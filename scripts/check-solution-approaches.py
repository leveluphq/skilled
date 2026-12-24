#!/usr/bin/env python3
"""Run the solutions published in code tabs on the written pages.

Each <CodeTabs name="..."> in a lesson's chapter or a resource is one solution
in a few languages. This compiles and runs every one of them against the cases
in test/walkthroughs/approaches/, with the imports LeetCode adds. The cases for
the count-islands lesson are in count-islands.json, and the cases for the
guide bfs-vs-dfs are in guides/bfs-vs-dfs.json.

    python3 scripts/check-solution-approaches.py                      every page
    python3 scripts/check-solution-approaches.py count-islands        one lesson
    python3 scripts/check-solution-approaches.py guides/bfs-vs-dfs    one resource

Java needs a JDK (WALKTHROUGH_JAVA_HOME or javac on PATH), C++ needs g++.
A language whose compiler is missing fails unless --languages leaves it out.

A cases file looks like this:

    {
      "method": "numIslands",
      "params": ["char[][]"],
      "returns": "int",
      "compare": "exact",
      "cases": [{ "args": [[["1"]]], "expected": 1 }]
    }

Types: int, long, double, bool, string, char, their arrays (int[], int[][],
string[], string[][], char[][]), ListNode, TreeNode, node, and map<string,string[]>.
Lists are arrays of values and trees are level order arrays with null gaps. A
`node` is written as its value and passed as that node of the tree in the first
argument, or as a new node when the tree doesn't have it.
`javaTypes`, `cppTypes` and `pythonNames` override a signature where a problem
needs one, such as {"javaReturns": "List<Integer>"}.

compare: "exact"; "unordered" ignores the order of the outer list; "groups"
also ignores the order inside each item. `mutates` names the argument to compare
when the method returns nothing. "design": true replays LeetCode's operations:
{"ops": ["MinStack", "push"], "args": [[], [1]], "expected": [null, null]}.
"only" limits a case to solutions by name, and "skip" leaves some out. A page
whose tabs solve different problems lists what differs under the tab's name:
{"solutions": {"lower-bound": {"method": "lowerBound", "cases": []}}}.

When LeetCode supplies a function that the solution calls, such as isBadVersion,
`provided` holds it for each language and each case's "given" is a whole number
it can read: `given` in Python, JavaScript and C++, `Given.value` in Java.
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CHAPTERS = [ROOT / 'src/content/lesson-walkthroughs' / folder for folder in ('curriculum', 'foundations/chapters')]
RESOURCES = ROOT / 'src/content/resources'
CASES = ROOT / 'test/walkthroughs/approaches'
LANGUAGES = ['python', 'java', 'cpp', 'javascript']


def pages():
    """Every article that can hold solutions, by the name of its cases file."""
    found = {file.stem: file for folder in CHAPTERS for file in sorted(folder.glob('*.md'))}
    found.update({f'{file.parent.name}/{file.stem}': file for file in sorted(RESOURCES.glob('*/*.mdx'))})
    return found


def published(lesson, file):
    """The code of every solution on the page: {name: {language: code}}."""
    source = file.read_text(encoding='utf8')
    found = {}
    for name, body in re.findall(r'<CodeTabs name="([a-z0-9-]+)">\n(.*?)\n</CodeTabs>', source, re.S):
        if name in found:
            raise ValueError(f'{lesson}: two solutions are named {name}')
        found[name] = {language: code for language, code in re.findall(r'^```([a-z]+)\n(.*?)^```$', body, re.S | re.M)}
    return found


# --- Values written out in each language -----------------------------------

def quote(text):
    return json.dumps(text, ensure_ascii=True)


def char(text):
    return {"'": "'\\''", '\\': "'\\\\'"}.get(text, f"'{text}'")


JAVA = {'int': 'int', 'long': 'long', 'double': 'double', 'bool': 'boolean', 'string': 'String', 'char': 'char',
        'ListNode': 'ListNode', 'TreeNode': 'TreeNode', 'node': 'TreeNode', 'map<string,string[]>': 'Map<String, List<String>>'}
CPP = {'int': 'int', 'long': 'long long', 'double': 'double', 'bool': 'bool', 'string': 'string', 'char': 'char',
       'ListNode': 'ListNode*', 'TreeNode': 'TreeNode*', 'node': 'TreeNode*', 'map<string,string[]>': 'unordered_map<string, vector<string>>'}


def java_type(kind):
    return java_type(kind[:-2]) + '[]' if kind.endswith('[]') else JAVA[kind]


def cpp_type(kind):
    return f'vector<{cpp_type(kind[:-2])}>' if kind.endswith('[]') else CPP[kind]


def java_value(kind, value):
    if kind.endswith('[]'):
        return f'new {java_type(kind)} {{' + ', '.join(java_value(kind[:-2], item) for item in value) + '}'
    if kind == 'ListNode':
        return 'Check.list(' + ', '.join(map(str, value)) + ')'
    if kind == 'TreeNode':
        return 'Check.tree(new Integer[] {' + ', '.join('null' if item is None else str(item) for item in value) + '})'
    if kind == 'node':
        return f'Check.node(a0, {value})'
    if kind == 'map<string,string[]>':
        return 'Check.map(new String[][] {' + ', '.join(
            '{' + ', '.join(quote(item) for item in [key, *items]) + '}' for key, items in value.items()) + '})'
    if kind == 'string':
        return quote(value)
    if kind == 'char':
        return char(value)
    if kind == 'long':
        return f'{value}L'
    return json.dumps(value)


def cpp_value(kind, value):
    if kind.endswith('[]'):
        return f'{cpp_type(kind)}{{' + ', '.join(cpp_value(kind[:-2], item) for item in value) + '}'
    if kind == 'ListNode':
        return 'makeList({' + ', '.join(map(str, value)) + '})'
    if kind == 'TreeNode':
        return 'makeTree({' + ', '.join('"null"' if item is None else f'"{item}"' for item in value) + '})'
    if kind == 'node':
        return f'findNode(a0, {value})'
    if kind == 'map<string,string[]>':
        return cpp_type(kind) + '{' + ', '.join(
            '{' + quote(key) + ', {' + ', '.join(map(quote, items)) + '}}' for key, items in value.items()) + '}'
    if kind == 'string':
        return f'string({quote(value)})'
    if kind == 'char':
        return char(value)
    if kind == 'long':
        return f'{value}LL'
    return json.dumps(value)


# --- Programs that print one JSON value per case ----------------------------

PYTHON = '''
from typing import *
from collections import *
from functools import *
from itertools import *
from heapq import *
from bisect import *
import math, sys, json, copy
sys.setrecursionlimit(20000)
class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right
def _list(values):
    head = None
    for value in reversed(values): head = ListNode(value, head)
    return head
def _tree(values):
    if not values or values[0] is None: return None
    nodes = [None if value is None else TreeNode(value) for value in values]
    waiting = deque([nodes[0]]); rest = iter(nodes[1:])
    while waiting:
        node = waiting.popleft()
        for side in ('left', 'right'):
            child = next(rest, None)
            setattr(node, side, child)
            if child: waiting.append(child)
    return nodes[0]
def _node(root, value):
    waiting = [root]
    while waiting:
        node = waiting.pop()
        if node and node.val == value: return node
        if node: waiting += [node.left, node.right]
    return TreeNode(value)
def _out(value):
    if isinstance(value, ListNode):
        items = []
        while value:
            items.append(value.val); value = value.next
            if len(items) > 10000: raise RuntimeError('The returned list has a loop')
        return items
    if isinstance(value, TreeNode): return value.val
    if isinstance(value, (list, tuple, set, deque)): return [_out(item) for item in value]
    return value
'''

JAVASCRIPT = '''
function ListNode(val, next) { this.val = val === undefined ? 0 : val; this.next = next === undefined ? null : next; }
function TreeNode(val, left, right) { this.val = val === undefined ? 0 : val; this.left = left === undefined ? null : left; this.right = right === undefined ? null : right; }
const _list = (values) => values.reduceRight((next, value) => new ListNode(value, next), null);
const _tree = (values) => {
  if (!values.length || values[0] === null) return null;
  const root = new TreeNode(values[0]); const waiting = [root]; let at = 1;
  while (waiting.length) {
    const node = waiting.shift();
    for (const side of ['left', 'right']) {
      const value = at < values.length ? values[at++] : null;
      if (value !== null) { node[side] = new TreeNode(value); waiting.push(node[side]); }
    }
  }
  return root;
};
const _node = (root, value) => {
  const find = (node) => node && (node.val === value ? node : find(node.left) || find(node.right));
  return find(root) || new TreeNode(value);
};
const _out = (value) => {
  if (value instanceof ListNode) {
    const items = [];
    for (; value; value = value.next) { items.push(value.val); if (items.length > 10000) throw new Error('The returned list has a loop'); }
    return items;
  }
  if (value instanceof TreeNode) return value.val;
  if (value instanceof Set) return [...value].map(_out);
  if (Array.isArray(value)) return value.map(_out);
  return value === undefined ? null : value;
};
'''

JAVA_HEAD = '''
import java.util.*;
import java.util.function.*;
import java.util.stream.*;
'''
JAVA_TAIL = '''
class ListNode { int val; ListNode next; ListNode() {} ListNode(int val) { this.val = val; } ListNode(int val, ListNode next) { this.val = val; this.next = next; } }
class TreeNode { int val; TreeNode left, right; TreeNode() {} TreeNode(int val) { this.val = val; } TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; } }
class Check {
    static ListNode list(int... values) { ListNode head = null; for (int i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head); return head; }
    static Map<String, List<String>> map(String[][] rows) { Map<String, List<String>> out = new HashMap<>(); for (String[] row : rows) out.put(row[0], new ArrayList<>(Arrays.asList(row).subList(1, row.length))); return out; }
    static TreeNode tree(Integer[] values) {
        if (values.length == 0 || values[0] == null) return null;
        TreeNode root = new TreeNode(values[0]); Deque<TreeNode> waiting = new ArrayDeque<>(); waiting.add(root); int at = 1;
        while (!waiting.isEmpty()) {
            TreeNode node = waiting.remove();
            Integer left = at < values.length ? values[at] : null; at++;
            if (left != null) { node.left = new TreeNode(left); waiting.add(node.left); }
            Integer right = at < values.length ? values[at] : null; at++;
            if (right != null) { node.right = new TreeNode(right); waiting.add(node.right); }
        }
        return root;
    }
    static TreeNode find(TreeNode node, int value) { if (node == null || node.val == value) return node; TreeNode left = find(node.left, value); return left != null ? left : find(node.right, value); }
    static TreeNode node(TreeNode root, int value) { TreeNode found = find(root, value); return found != null ? found : new TreeNode(value); }
    static String text(String value) { StringBuilder out = new StringBuilder("\\""); for (char c : value.toCharArray()) { if (c == '"' || c == '\\\\') out.append('\\\\').append(c); else if (c < 32 || c > 126) out.append(String.format("\\\\u%04x", (int) c)); else out.append(c); } return out.append('"').toString(); }
    static String json(Object value) {
        if (value == null) return "null";
        if (value instanceof String) return text((String) value);
        if (value instanceof Character) return text(value.toString());
        if (value instanceof ListNode) { List<Object> items = new ArrayList<>(); for (ListNode node = (ListNode) value; node != null; node = node.next) { items.add(node.val); if (items.size() > 10000) throw new RuntimeException("The returned list has a loop"); } return json(items); }
        if (value instanceof TreeNode) return json(((TreeNode) value).val);
        if (value instanceof Collection) return ((Collection<?>) value).stream().map(Check::json).collect(Collectors.joining(",", "[", "]"));
        if (value.getClass().isArray()) { List<Object> items = new ArrayList<>(); for (int i = 0; i < java.lang.reflect.Array.getLength(value); i++) items.add(java.lang.reflect.Array.get(value, i)); return json(items); }
        return value.toString();
    }
}
'''

CPP_HEAD = '''
#include <algorithm>
#include <array>
#include <climits>
#include <cmath>
#include <cstdint>
#include <deque>
#include <functional>
#include <iostream>
#include <list>
#include <map>
#include <memory>
#include <numeric>
#include <queue>
#include <set>
#include <sstream>
#include <stack>
#include <stdexcept>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>
using namespace std;
struct ListNode { int val; ListNode *next; ListNode() : val(0), next(nullptr) {} ListNode(int x) : val(x), next(nullptr) {} ListNode(int x, ListNode *next) : val(x), next(next) {} };
struct TreeNode { int val; TreeNode *left; TreeNode *right; TreeNode() : val(0), left(nullptr), right(nullptr) {} TreeNode(int x) : val(x), left(nullptr), right(nullptr) {} TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {} };
ListNode* makeList(vector<int> values) { ListNode* head = nullptr; for (int i = (int)values.size() - 1; i >= 0; i--) head = new ListNode(values[i], head); return head; }
TreeNode* makeTree(vector<string> values) {
    if (values.empty() || values[0] == "null") return nullptr;
    TreeNode* root = new TreeNode(stoi(values[0])); queue<TreeNode*> waiting; waiting.push(root); size_t at = 1;
    while (!waiting.empty()) {
        TreeNode* node = waiting.front(); waiting.pop();
        if (at < values.size() && values[at] != "null") { node->left = new TreeNode(stoi(values[at])); waiting.push(node->left); } at++;
        if (at < values.size() && values[at] != "null") { node->right = new TreeNode(stoi(values[at])); waiting.push(node->right); } at++;
    }
    return root;
}
TreeNode* searchNode(TreeNode* node, int value) { if (!node || node->val == value) return node; TreeNode* left = searchNode(node->left, value); return left ? left : searchNode(node->right, value); }
TreeNode* findNode(TreeNode* root, int value) { TreeNode* found = searchNode(root, value); return found ? found : new TreeNode(value); }
'''
CPP_OUT = '''
string toJson(const string& value) { string out = "\\""; for (char c : value) { if (c == '"' || c == '\\\\') out += '\\\\'; out += c; } return out + "\\""; }
string toJson(const char* value) { return toJson(string(value)); }
string toJson(char value) { return toJson(string(1, value)); }
string toJson(bool value) { return value ? "true" : "false"; }
string toJson(int value) { return to_string(value); }
string toJson(long value) { return to_string(value); }
string toJson(long long value) { return to_string(value); }
string toJson(double value) { ostringstream out; out.precision(17); out << value; return out.str(); }
string toJson(TreeNode* value) { return value ? to_string(value->val) : "null"; }
template <typename T> string toJson(const vector<T>& values) { string out = "["; for (size_t i = 0; i < values.size(); i++) { if (i) out += ","; out += toJson(static_cast<T>(values[i])); } return out + "]"; }
string toJson(ListNode* value) { vector<int> items; for (; value; value = value->next) { items.push_back(value->val); if (items.size() > 10000) throw runtime_error("The returned list has a loop"); } return toJson(items); }
'''


def with_provided(language, code, spec):
    """The published code next to what LeetCode adds to it. C++ needs it first."""
    provided = spec.get('provided', {}).get(language)
    if not provided:
        return code
    given = {'python': 'given = 0', 'javascript': 'let given = 0;', 'cpp': 'int given = 0;',
             'java': 'class Given { static int value; }'}[language]
    parts = [given, provided, code] if language == 'cpp' else [code, given, provided]
    return '\n'.join(parts) + '\n'


def give(language, spec, case):
    """Sets the hidden number that the provided function reads."""
    if language not in spec.get('provided', {}):
        return ''
    return {'python': f'given = {case["given"]}\n', 'java': f'Given.value = {case["given"]}; '}.get(
        language, f'given = {case["given"]}; ')


def program(language, code, spec, cases):
    method, params = spec.get('method'), spec.get('params', [])
    returns, mutates = spec.get('returns'), spec.get('mutates')
    if spec.get('design'):
        return design_program(language, code, spec, cases)
    code = with_provided(language, code, spec)
    if language in ('python', 'javascript'):
        wrap = {'ListNode': '_list', 'TreeNode': '_tree'}
        nodes = [f'args[{i}] = _node(args[0], args[{i}])' for i, kind in enumerate(params) if kind == 'node']
        lines = []
        for case in cases:
            args = [f'{wrap.get(kind, "")}({python_or_js(language, value)})' for kind, value in zip(params, case['args'])]
            if language == 'python':
                name = spec.get('pythonNames', {}).get(method, method)
                call = f'Solution().{name}(*args)' if 'class Solution' in code else f'{name}(*args)'
                shown = f'args[{mutates}]' if mutates is not None else 'result'
                lines.append(give(language, spec, case) + f'args = [{", ".join(args)}]\n' + ''.join(f'{line}\n' for line in nodes) + f'result = {call}\nprint(json.dumps(_out({shown})))')
            else:
                shown = f'args[{mutates}]' if mutates is not None else 'result'
                lines.append(give(language, spec, case) + f'{{ const args = [{", ".join(args)}]; ' + ''.join(f'{line}; ' for line in nodes) + f'const result = {method}(...args); console.log(JSON.stringify(_out({shown}))); }}')
        head = PYTHON if language == 'python' else JAVASCRIPT
        return head + '\n' + code + '\n' + '\n'.join(lines) + '\n'
    if language == 'java':
        types = spec.get('javaParams') or [java_type(kind) for kind in params]
        lines = []
        for case in cases:
            declared = ' '.join(f'{kind} a{i} = {java_argument(kind, params[i], case["args"][i])};' for i, kind in enumerate(types))
            call = f'new Solution().{method}({", ".join(f"a{i}" for i in range(len(params)))})'
            body = f'{call}; System.out.println(Check.json(a{mutates}));' if mutates is not None else f'Object result = {call}; System.out.println(Check.json(result));'
            lines.append(give(language, spec, case) + f'{{ {declared} {body} }}')
        return JAVA_HEAD + code + JAVA_TAIL + 'public class Main { public static void main(String[] ignored) {\n' + '\n'.join(lines) + '\n} }\n'
    types = [cpp_type(kind) for kind in params]
    lines = []
    for case in cases:
        declared = ' '.join(f'{kind} a{i} = {cpp_value(params[i], case["args"][i])};' for i, kind in enumerate(types))
        call = f'Solution().{method}({", ".join(f"a{i}" for i in range(len(params)))})'
        body = f'{call}; cout << toJson(a{mutates}) << endl;' if mutates is not None else f'auto result = {call}; cout << toJson(result) << endl;'
        lines.append(give(language, spec, case) + f'{{ {declared} {body} }}')
    return CPP_HEAD + code + CPP_OUT + 'int main() {\n' + '\n'.join(lines) + '\n}\n'


def java_argument(declared, kind, value):
    if declared.startswith('List<'):
        return f'new ArrayList<>(Arrays.asList({", ".join(java_value(kind[:-2], item) for item in value)}))'
    return java_value(kind, value)


def python_or_js(language, value):
    return repr(value) if language == 'python' else json.dumps(value)


def design_program(language, code, spec, cases):
    """LeetCode's class problems: a constructor, then one call per operation."""
    kinds = spec['operations']  # {"push": {"params": ["int"], "returns": null}}
    blocks = []
    for case in cases:
        name = case['ops'][0]
        ctor_kinds = kinds.get(name, {}).get('params', [])
        value = {'java': java_value, 'cpp': cpp_value}.get(language, lambda kind, item: python_or_js(language, item))
        ctor = ', '.join(value(kind, item) for kind, item in zip(ctor_kinds, case['args'][0]))
        lines = {'python': [f'it = {name}({ctor})', 'print("null")'],
                 'javascript': [f'const it = new {name}({ctor}); console.log("null");'],
                 'java': [f'{name} it = new {name}({ctor}); System.out.println("null");'],
                 'cpp': [f'{name} it{"(" + ctor + ")" if ctor else ""}; cout << "null" << endl;']}[language]
        for op, args in zip(case['ops'][1:], case['args'][1:]):
            call = f'it.{op}({", ".join(value(kind, item) for kind, item in zip(kinds[op].get("params", []), args))})'
            quiet = kinds[op].get('returns') is None
            lines += {'python': [call, 'print("null")'] if quiet else [f'print(json.dumps({call}))'],
                      'javascript': [f'{call}; console.log("null");'] if quiet else [f'console.log(JSON.stringify({call}));'],
                      'java': [f'{call}; System.out.println("null");'] if quiet else [f'System.out.println(Check.json({call}));'],
                      'cpp': [f'{call}; cout << "null" << endl;'] if quiet else [f'cout << toJson({call}) << endl;']}[language]
        blocks.append('\n'.join(lines) if language == 'python' else '{\n' + '\n'.join(lines) + '\n}')
    body = '\n'.join(blocks)
    if language == 'python':
        return PYTHON + '\n' + code + '\n' + body + '\n'
    if language == 'javascript':
        return JAVASCRIPT + '\n' + code + '\n' + body + '\n'
    if language == 'java':
        return JAVA_HEAD + code + JAVA_TAIL + 'public class Main { public static void main(String[] ignored) {\n' + body + '\n} }\n'
    return CPP_HEAD + code + CPP_OUT + 'int main() {\n' + body + '\n}\n'


def run(language, source):
    with tempfile.TemporaryDirectory(prefix='skilled-approach-') as folder:
        home = os.environ.get('WALKTHROUGH_JAVA_HOME')
        java = (lambda tool: str(Path(home) / 'bin' / tool) if home else tool)
        # GCC 13 reports a false array-bounds error inside std::vector's own copy, so that warning is off.
        name, build, command = {
            'python': ('main.py', None, [sys.executable, 'main.py']),
            'javascript': ('main.js', None, [os.environ.get('RUNNER_NODE') or 'node', 'main.js']),
            'java': ('Main.java', [java('javac'), '-encoding', 'UTF-8', '-Xlint:none', 'Main.java'], [java('java'), '-Xss16m', '-cp', '.', 'Main']),
            'cpp': ('main.cpp', ['g++', '-std=c++17', '-O1', '-Wall', '-Wextra', '-Werror', '-Wno-unused-function', '-Wno-array-bounds', '-o', 'main', 'main.cpp'], ['./main']),
        }[language]
        (Path(folder) / name).write_text(source, encoding='utf8')
        for step in filter(None, [build, command]):
            done = subprocess.run(step, cwd=folder, capture_output=True, text=True, timeout=120)
            if done.returncode:
                raise RuntimeError((done.stderr or done.stdout)[-2500:])
        return [json.loads(line) for line in done.stdout.splitlines()]


def settle(value, how):
    if how == 'groups' and isinstance(value, list):
        value = [sorted(item, key=json.dumps) if isinstance(item, list) else item for item in value]
    if how in ('groups', 'unordered') and isinstance(value, list):
        return sorted(value, key=json.dumps)
    return value


def check(lesson, name, language, code, spec):
    cases = [case for case in spec.get('cases', []) if name in case.get('only', [name]) and name not in case.get('skip', [])]
    if not cases:
        return 'has no cases'
    try:
        printed = run(language, program(language, code, spec, cases))
    except (RuntimeError, subprocess.TimeoutExpired) as error:
        return str(error)
    how = spec.get('compare', 'exact')
    if spec.get('design'):
        expected = [item for case in cases for item in case['expected']]
        return None if printed == expected else f'expected {expected}, got {printed}'
    for case, result in zip(cases, printed):
        if settle(result, how) != settle(case['expected'], how):
            return f'{json.dumps(case["args"])[:300]}: expected {json.dumps(case["expected"])[:300]}, got {json.dumps(result)[:300]}'
    return None if len(printed) == len(cases) else f'printed {len(printed)} results for {len(cases)} cases'


def main():
    parser = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    parser.add_argument('lessons', nargs='*')
    parser.add_argument('--languages', nargs='+', choices=LANGUAGES, default=LANGUAGES)
    args = parser.parse_args()
    tools = {'java': os.environ.get('WALKTHROUGH_JAVA_HOME') or shutil.which('javac'), 'cpp': shutil.which('g++')}
    missing = [language for language in args.languages if language in tools and not tools[language]]
    if missing:
        sys.exit(f'No compiler for {", ".join(missing)}. Install one or choose --languages.')
    work, failures = [], []
    unknown = set(args.lessons) - set(pages())
    if unknown:
        sys.exit(f'No page named {", ".join(sorted(unknown))}')
    for lesson, file in pages().items():
        if args.lessons and lesson not in args.lessons:
            continue
        solutions = published(lesson, file)
        if not solutions:
            continue
        cases = CASES / f'{lesson}.json'
        if not cases.exists():
            failures.append(f'{lesson}: write {cases.relative_to(ROOT)}')
            continue
        spec = json.loads(cases.read_text(encoding='utf8'))
        for name, code in solutions.items():
            if not set(LANGUAGES) <= set(code):
                failures.append(f'{lesson}/{name}: needs {", ".join(LANGUAGES)}; has {", ".join(code)}')
            own = {**spec, **spec.get('solutions', {}).get(name, {})}
            work += [(lesson, name, language, code[language], own) for language in args.languages if language in code]
    with ThreadPoolExecutor(max_workers=4) as pool:
        for item, problem in zip(work, pool.map(lambda item: check(*item), work)):
            if problem:
                failures.append(f'{item[0]}/{item[1]} in {item[2]}: {problem}')
    for failure in failures:
        print(f'FAIL {failure}\n')
    print(f'{len(work) - sum(" in " in failure.split(":")[0] for failure in failures)} of {len(work)} solutions pass.')
    sys.exit(bool(failures) or not work)


if __name__ == '__main__':
    main()
