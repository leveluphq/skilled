/** Name, Big O, input kind, code and arguments of functions that people may paste into the calculator. */
export const measuredFunctions: [string, string, string, string, string?][] = [
  ['sum reduce', 'O(n)', 'array', String.raw`const sum = nums => nums.reduce((a,b)=>a+b, 0)`],
  ['math max', 'O(n)', 'array', String.raw`const f = nums => Math.max(...nums)`],
  ['first', 'O(1)', 'array', String.raw`const first = nums => nums[0]`],
  [
    'pairs',
    'O(n²)',
    'array',
    String.raw`function p(nums){let c=0;for(let i=0;i<nums.length;i++)for(let j=0;j<nums.length;j++)if(nums[i]+nums[j]===7)c++;return c}`,
  ],
  [
    'dup loops',
    'O(n²)',
    'array',
    String.raw`function d(nums) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] === nums[j]) return true;
    }
  }
  return false;
}`,
  ],
  [
    'dup set2',
    'O(n)',
    'array',
    String.raw`function d(nums){const s=new Set();for(const n of nums){if(s.has(n))return true;s.add(n)}return false}`,
  ],
  [
    'dup sort',
    'O(n log n)',
    'array',
    String.raw`function d(nums){nums.sort((a,b)=>a-b);for(let i=1;i<nums.length;i++)if(nums[i]===nums[i-1])return true;return false}`,
  ],
  [
    'dup includes',
    'O(n²)',
    'array',
    String.raw`function d(nums){const seen=[];for(const n of nums){if(seen.includes(n))return true;seen.push(n)}return false}`,
  ],
  [
    'two sum map',
    'O(n)',
    'array',
    String.raw`var twoSum = function(nums, target) {
    const map = new Map();
    for (let i = 0; i < nums.length; i++) {
        if (map.has(target - nums[i])) return [map.get(target - nums[i]), i];
        map.set(nums[i], i);
    }
};`,
  ],
  [
    'three loops',
    'O(n³)',
    'array',
    String.raw`function t(a){let c=0;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)for(let k=j+1;k<a.length;k++)if(a[i]+a[j]+a[k]===0)c++;return c}`,
  ],
  [
    'binary search',
    'O(log n)',
    'array',
    String.raw`function bs(nums, target){let lo=0,hi=nums.length-1;while(lo<=hi){const m=(lo+hi)>>1;if(nums[m]===target)return m;if(nums[m]<target)lo=m+1;else hi=m-1}return -1}`,
  ],
  [
    'binary search rec',
    'O(log n)',
    'array',
    String.raw`const bs=(a,t,lo=0,hi=a.length-1)=>{if(lo>hi)return -1;const m=Math.floor((lo+hi)/2);return a[m]===t?m:a[m]<t?bs(a,t,m+1,hi):bs(a,t,lo,m-1)}`,
  ],
  [
    'merge sort',
    'O(n log n)',
    'array',
    String.raw`function mergeSort(a){if(a.length<2)return a;const m=a.length>>1;const l=mergeSort(a.slice(0,m)),r=mergeSort(a.slice(m));const o=[];let i=0,j=0;while(i<l.length&&j<r.length)o.push(l[i]<=r[j]?l[i++]:r[j++]);while(i<l.length)o.push(l[i++]);while(j<r.length)o.push(r[j++]);return o}`,
  ],
  [
    'quick first pivot',
    'O(n²)',
    'array',
    String.raw`function quickSort(a){if(a.length<2)return a;const [p,...rest]=a;return [...quickSort(rest.filter(x=>x<p)),p,...quickSort(rest.filter(x=>x>=p))]}`,
  ],
  [
    'insertion',
    'O(n²)',
    'array',
    String.raw`function ins(a){for(let i=1;i<a.length;i++){const v=a[i];let j=i-1;while(j>=0&&a[j]>v){a[j+1]=a[j];j--}a[j+1]=v}return a}`,
  ],
  [
    'heap sort',
    'O(n log n)',
    'array',
    String.raw`function hs(a){const n=a.length;const sift=(i,n)=>{while(true){let l=2*i+1,b=i;if(l<n&&a[l]>a[b])b=l;if(l+1<n&&a[l+1]>a[b])b=l+1;if(b===i)return;[a[i],a[b]]=[a[b],a[i]];i=b}};for(let i=n>>1;i>=0;i--)sift(i,n);for(let e=n-1;e>0;e--){[a[0],a[e]]=[a[e],a[0]];sift(0,e)}return a}`,
  ],
  [
    'heapify only',
    'O(n)',
    'array',
    String.raw`function hs(a){const n=a.length;const sift=(i,n)=>{while(true){let l=2*i+1,b=i;if(l<n&&a[l]>a[b])b=l;if(l+1<n&&a[l+1]>a[b])b=l+1;if(b===i)return;[a[i],a[b]]=[a[b],a[i]];i=b}};for(let i=n>>1;i>=0;i--)sift(i,n);return a}`,
  ],
  ['builtin sort default', 'O(n log n)', 'array', String.raw`const s = a => [...a].sort()`],
  [
    'sort in loop',
    'O(n² log n)',
    'array',
    String.raw`function s(a){for(let i=0;i<a.length;i++){a.slice().map(x => (x * 7919) % 10007).sort((x,y)=>x-y)}}`,
  ],
  [
    'shift queue',
    'O(n²)',
    'array',
    String.raw`function q(a){let t=0;while(a.length){t+=a.shift()}return t}`,
  ],
  [
    'slice recursion',
    'O(n²)',
    'array',
    String.raw`function sum(a){return a.length===0?0:a[0]+sum(a.slice(1))}`,
  ],
  [
    'daily temps',
    'O(n)',
    'array',
    String.raw`var dt=function(t){const st=[],r=Array(t.length).fill(0);for(let i=0;i<t.length;i++){while(st.length&&t[st[st.length-1]]<t[i]){const j=st.pop();r[j]=i-j}st.push(i)}return r}`,
  ],
  [
    'lis dp',
    'O(n²)',
    'array',
    String.raw`function lis(a){const d=a.map(()=>1);for(let i=0;i<a.length;i++)for(let j=0;j<i;j++)if(a[j]<a[i])d[i]=Math.max(d[i],d[j]+1);return Math.max(...d)}`,
  ],
  [
    'subsets',
    'O(2ⁿ)',
    'array',
    String.raw`var subsets=function(nums){const out=[];const go=(i,path)=>{if(i===nums.length){out.push([...path]);return}go(i+1,path);path.push(nums[i]);go(i+1,path);path.pop()};go(0,[]);return out}`,
  ],
  [
    'permutations',
    'O(n!)',
    'array',
    String.raw`function permute(nums){const out=[];const go=(p,used)=>{if(p.length===nums.length){out.push(p.slice());return}for(let i=0;i<nums.length;i++){if(used.has(i))continue;used.add(i);p.push(nums[i]);go(p,used);p.pop();used.delete(i)}};go([],new Set());return out}`,
  ],
  [
    'pal reverse',
    'O(n)',
    'string',
    String.raw`const pal = (s) => { const t = s.toLowerCase().replace(/[^a-z0-9]/g, ''); return t === t.split('').reverse().join('') }`,
  ],
  [
    'substrings pal',
    'O(n³)',
    'string',
    String.raw`function cs(s){let c=0;for(let i=0;i<s.length;i++)for(let j=i+1;j<=s.length;j++){const t=s.slice(i,j);let ok=true;for(let a=0,b=t.length-1;a<b;a++,b--)if(t[a]!==t[b]){ok=false;break}if(ok)c++}return c}`,
  ],
  [
    'anagram sort',
    'O(n log n)',
    'string',
    String.raw`const isAnagram=(s,t)=>s.split('').sort().join('')===t.split('').sort().join('')`,
  ],
  [
    'split for in',
    'O(n)',
    'string',
    String.raw`function f(s){const c={};for(const i in s)c[s[i]]=1+(c[s[i]]||0);let b=0;for(const k in c)b=Math.max(b,c[k]);return b}`,
  ],
  [
    'fib arrow',
    'O(2ⁿ)',
    'number',
    String.raw`const fib = n => n < 2 ? n : fib(n - 1) + fib(n - 2)`,
  ],
  ['three pow', 'O(3ⁿ)', 'number', String.raw`const t=n=>n<1?1:t(n-1)+t(n-1)+t(n-1)`],
  [
    'fib memo',
    'O(n)',
    'number',
    String.raw`function fib(n, memo = {}){if(n<2)return n;if(memo[n])return memo[n];return memo[n]=fib(n-1,memo)+fib(n-2,memo)}`,
  ],
  ['factorial', 'O(n)', 'number', String.raw`const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));`],
  [
    'is prime',
    'O(√n)',
    'number',
    String.raw`function isPrime(n){if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true}`,
  ],
  [
    'is prime n',
    'O(n)',
    'number',
    String.raw`function isPrime(n){for(let i=2;i<n;i++)if(n%i===0)return false;return true}`,
  ],
  [
    'halving',
    'O(log n)',
    'number',
    String.raw`function d(n){let c=0;while(n>1){n=Math.floor(n/2);c++}return c}`,
  ],
  [
    'sum digits',
    'O(log n)',
    'number',
    String.raw`function sd(n){let s=0;while(n){s+=n%10;n=Math.floor(n/10)}return s}`,
  ],
  [
    'fast pow',
    'O(log n)',
    'number',
    String.raw`function pow(x,n){if(n===0)return 1;const h=pow(x,n>>1);return n%2?h*h*x:h*h}`,
  ],
  ['gauss', 'O(1)', 'number', String.raw`const g = (n) => (n * (n + 1)) / 2`],
  [
    'harmonic',
    'O(n log n)',
    'number',
    String.raw`function f(n){let c=0;for(let i=1;i<=n;i++)for(let j=i;j<=n;j+=i)c++;return c}`,
  ],
  [
    'sieve',
    'O(n)',
    'number',
    String.raw`function s(n){const p=new Uint8Array(n+1).fill(1);for(let i=2;i*i<=n;i++)if(p[i])for(let j=i*i;j<=n;j+=i)p[j]=0;return p}`,
  ],
  [
    'matrix mult',
    'O(n³)',
    'number',
    String.raw`function mm(n){let c=0;for(let i=0;i<n;i++){for(let j=0;j<n;j++){for(let k=0;k<n;k++){c+=i*j*k}}}return c}`,
  ],
  ['do while', 'O(n)', 'number', String.raw`function f(n){let i=0;do{i++}while(i<n);return i}`],
  [
    'n queens',
    'O(n!)',
    'number',
    String.raw`function q(n){let c=0;const go=(r,cs)=>{if(r===n){c++;return}for(let i=0;i<n;i++)if(cs.every((x,y)=>x!==i&&Math.abs(x-i)!==r-y))go(r+1,[...cs,i])};go(0,[]);return c}`,
  ],
  [
    'class inside',
    'O(n)',
    'array',
    String.raw`function f(nums){class Node{constructor(v,next){this.v=v;this.next=next}} let h=null;for(const n of nums)h=new Node(n,h);let c=0;while(h){c++;h=h.next}return c}`,
  ],
  [
    'generator',
    'O(n)',
    'array',
    String.raw`function f(nums){function* g(){for(const n of nums)yield n*2} let t=0;for(const x of g())t+=x;return t}`,
  ],
  [
    'sort + 8 scans',
    'O(n log n)',
    'array',
    String.raw`function f(a){a.sort((x,y)=>x-y);let t=0;for(let k=0;k<8;k++)for(const x of a)t+=x;return t}`,
  ],
  [
    'arrow asi',
    'O(n)',
    'array',
    String.raw`const twice = x => x * 2
const f = nums => nums
  .map(twice)
  .filter(x => x > 3 ? true : false)
const other = 3`,
  ],
  [
    'export default',
    'O(n)',
    'array',
    String.raw`export default function f(nums){return nums.map(x=>x+1)}`,
  ],
  [
    'regex & template',
    'O(n)',
    'string',
    'function f(s) { let t = 0; for (const c of s) { if (/[/\\]a-z)]/.test(c)) t += `${c}${[1].map((x) => `${x}`)}`.length / 2 / 1; } return t }',
  ],
  [
    'curried',
    'O(n)',
    'array',
    String.raw`const f = (a) => { const add = x => y => x + y
  const inc = add(1)
  return a.map(inc) }`,
  ],
];
