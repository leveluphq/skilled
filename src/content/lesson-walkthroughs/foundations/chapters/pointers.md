## What a pointer looks like in memory

Think of memory as a long street of numbered houses. An object lives at one of the addresses. A pointer doesn't hold the object, only its address. The steps below run the same code as the ten-language example, with made-up addresses.

<Steps title="Two variables that point to one object" frames={[
  { text: 'Create an object with the value 1. It lives at address 100, and the variable original holds that address.', rows: [{ label: 'original', cells: [100], on: [0] }, { label: 'at 100', cells: ['value: 1'] }] },
  { text: 'Set alias = original. This copies the address and not the object. There is still only one object.', rows: [{ label: 'original', cells: [100] }, { label: 'alias', cells: [100], on: [0] }, { label: 'at 100', cells: ['value: 1'] }] },
  { text: 'Set alias.value = 2. The program follows alias to address 100 and changes the object there. Read original.value and you also get 2, because it looks in the same place.', rows: [{ label: 'original', cells: [100] }, { label: 'alias', cells: [100] }, { label: 'at 100', cells: ['value: 2'], on: [0] }] },
  { text: 'Point alias at a new object with the value 9. The new object lives at address 200, and only the address inside alias changes. original still leads to 2.', rows: [{ label: 'original', cells: [100] }, { label: 'alias', cells: [200], on: [0] }, { label: 'at 100', cells: ['value: 2'] }, { label: 'at 200', cells: ['value: 9'] }] }
]} />

The last two steps are the part to remember. **Changing the object** shows up through every variable that points to it. **Pointing a variable somewhere else** affects only that variable.

## Pointers vs. references

C++ has both, so it's the clearest place to see the difference.

<table>
  <thead><tr><th></th><th>Pointer, `int* p = &score`</th><th>Reference, `int& r = score`</th></tr></thead>
  <tbody>
    <tr><td>What it is</td><td>A variable that holds an address</td><td>A second name for an existing variable</td></tr>
    <tr><td>Can it be null?</td><td>Yes, `nullptr`</td><td>No</td></tr>
    <tr><td>Can you create it empty and set it later?</td><td>Yes</td><td>No</td></tr>
    <tr><td>Can it switch to another variable?</td><td>Yes</td><td>No</td></tr>
    <tr><td>How do you get the value?</td><td>`*p`, or `p->name` for a field</td><td>`r`, or `r.name` for a field</td></tr>
    <tr><td>Can you do math on the address?</td><td>Yes, `p + 1` is the next item of an array</td><td>No</td></tr>
    <tr><td>Use it when</td><td>There may be nothing to point to, or it has to change, like `next` in a linked list</td><td>There is always a value, such as a function argument you don't want to copy</td></tr>
  </tbody>
</table>

```cpp
int score = 10;

int* pointer = &score;   // holds the address of score
*pointer = 20;           // score is now 20

int& reference = score;  // another name for score
reference = 30;          // score is now 30

int other = 50;
pointer = &other;        // pointer now leads to other, and score is still 30
reference = other;       // this copies 50 into score
```

The last line surprises people. A reference can't be switched to a new variable, so assigning to it changes the variable it already stands for.

Other languages use the word **reference** differently. In Java, Python, JavaScript, C# and Kotlin, a variable for an object holds a reference that you can point at a different object, and in most of them it can be null. That makes it closer to a C++ pointer, without the address math. Go has pointers and no references. Rust's references can't be null, and the compiler checks that the value they lead to still exists.

## Pass by value vs. pass by reference

When you call a function, does it get your variable or a copy of what's in it?

- **Pass by value:** the function gets a copy. Reassigning its parameter doesn't affect yours.
- **Pass by reference:** the function's parameter is your variable. Reassigning it changes yours.

Objects are where this gets confusing. In most languages the function gets a copy of the *address*. So it can change your object, but it can't make your variable point somewhere else.

<CodeTabs name="change-or-replace">

```python
class Box:
    def __init__(self, value):
        self.value = value

def change(box):
    box.value = 2  # Follows the address and changes the caller's object.

def replace(box):
    box = Box(9)  # Points this function's own variable at a new object.
    box.value = 10

def try_both():
    box = Box(1)
    change(box)
    after_change = box.value
    replace(box)
    after_replace = box.value
    return [after_change, after_replace]  # [2, 2]
```

```java
class Box {
    int value;

    Box(int value) {
        this.value = value;
    }
}

class Solution {
    // Follows the address and changes the caller's object.
    void change(Box box) {
        box.value = 2;
    }

    // Points this method's own variable at a new object.
    void replace(Box box) {
        box = new Box(9);
        box.value = 10;
    }

    int[] tryBoth() {
        Box box = new Box(1);
        change(box);
        int afterChange = box.value;
        replace(box);
        int afterReplace = box.value;
        return new int[] {afterChange, afterReplace}; // {2, 2}
    }
}
```

```cpp
struct Box {
    int value;
};

class Solution {
public:
    // Follows the address and changes the caller's object.
    void change(Box* box) {
        box->value = 2;
    }

    // Points this function's own variable at a new object.
    void replace(Box* box) {
        Box other{9};
        box = &other;
        box->value = 10;
    }

    vector<int> tryBoth() {
        Box box{1};
        change(&box);
        int afterChange = box.value;
        replace(&box);
        int afterReplace = box.value;
        return {afterChange, afterReplace}; // {2, 2}
    }
};
```

```javascript
class Box {
  constructor(value) {
    this.value = value;
  }
}

function change(box) {
  box.value = 2; // Follows the address and changes the caller's object.
}

function replace(box) {
  box = new Box(9); // Points this function's own variable at a new object.
  box.value = 10;
}

function tryBoth() {
  const box = new Box(1);
  change(box);
  const afterChange = box.value;
  replace(box);
  const afterReplace = box.value;
  return [afterChange, afterReplace]; // [2, 2]
}
```

</CodeTabs>

This is why linked list functions return the new head. If a function adds a node to the front, pointing its own `head` variable at that node does nothing for the caller.

<table>
  <thead><tr><th>Language</th><th>What a function gets</th></tr></thead>
  <tbody>
    <tr><td>Java, Kotlin</td><td>Always a copy. For an object, it's a copy of the reference.</td></tr>
    <tr><td>Python</td><td>The same object under a new name. Reassigning the name doesn't affect the caller.</td></tr>
    <tr><td>JavaScript, TypeScript</td><td>Always a copy. For an object or array, it's a copy of the reference.</td></tr>
    <tr><td>C++</td><td>You choose: `Box box` copies the whole object, `Box* box` copies its address, `Box& box` is the caller's variable.</td></tr>
    <tr><td>C#</td><td>A copy, unless you mark the parameter `ref`, `out` or `in`.</td></tr>
    <tr><td>Go</td><td>Always a copy. Pass a pointer, `*Box`, to let the function change the original.</td></tr>
    <tr><td>Swift</td><td>Structs, arrays and dictionaries act like copies. Class objects are shared. `inout` lets the function change your variable.</td></tr>
    <tr><td>Rust</td><td>The value itself moves in, except for simple types such as numbers, which are copied. Pass `&box` to lend it, or `&mut box` to let the function change it.</td></tr>
  </tbody>
</table>

## Common mistakes

- **Expecting `b = a` to copy an object.** It copies the address, so both names lead to one object. Copy it on purpose with something like `a.copy()` in Python or `{ ...a }` in JavaScript. Those copy only the outer object. [Deep cloning](/guides/javascript-deep-clone) covers the objects inside.
- **Building a grid from one row.** In Python, `[[0] * 3] * 3` makes three pointers to the same row, so changing one cell changes a whole column. Use `[[0] * 3 for _ in range(3)]`. `Array(3).fill([])` in JavaScript has the same problem.
- **Comparing addresses when you mean contents.** In Java, `==` on two objects asks if they're the same object. Use `equals`. In JavaScript, `===` on two objects does the same thing.
- **Following a null pointer.** This is the `NullPointerException` in Java and `Cannot read properties of null` in Chrome and Node. Check for null before you read a field.
- **Keeping a pointer to memory that's gone.** In C++, don't return the address of a local variable, and don't use a pointer after you `delete` what it points to.

## Questions people ask

### Does Python have pointers?

Not ones you can see. Every Python variable is a name that leads to an object, so two names can share one list or dictionary, just like two pointers. You can't do math on the address or follow it by hand the way you can in C. The `is` operator tells you whether two names lead to the same object.

### Is Java pass by value or pass by reference?

Always pass by value. The confusion comes from objects. The value of an object variable is a reference, so the method gets a copy of that reference. It can change your object, but it can't change which object your variable holds.

### What does it mean to dereference a pointer?

It means following the address to get the value that lives there. In C++ and Go you write `*p`. In Java, Python and JavaScript it happens by itself when you write `box.value`.

### Is a reference faster than a pointer in C++?

In practice, no. Compilers usually turn a reference into a pointer, so both cost the same. Choose by meaning: use a reference when there's always a value, and a pointer when there might not be. Either one is faster than copying a large object.

### What does "pointer" mean in the two pointers technique?

Usually just an index. In an array problem, `left` and `right` are two numbers that mark positions, and there's no memory address involved. In a linked list problem they really are references to nodes. [The two pointers pattern](/patterns/two-pointers) shows both.

## What to practice next

1. [Linked lists](/course/linked-lists) are nodes joined by pointers, so they're the best place to use this.
2. [Implement a linked list](/course/implement-a-linked-list) has you change the pointers yourself.
3. [Reverse Linked List](/course/reverse-a-linked-list/walkthrough) shows what happens when you lose one. The [pointer visualizer](/tools/linked-list-visualizer) lets you step through it.
