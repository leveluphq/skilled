export const outputLevels = ['Easy', 'Medium', 'Hard'] as const;
export type OutputLevel = (typeof outputLevels)[number];

export interface OutputQuestion {
  id: string;
  level: OutputLevel;
  title: string;
  code: string;
  /** What Node prints. A test runs every snippet to check it. */
  output: string;
  wrong: [string, string, string];
  /** Text between backticks is shown as code. */
  why: string;
}

export interface OutputTopic {
  id: string;
  name: string;
  /** What to know before you answer. */
  rule: string;
  read: { title: string; path: string };
  questions: OutputQuestion[];
}

export const outputTopics: OutputTopic[] = [
  {
    id: 'hoisting',
    name: 'Hoisting',
    rule: 'JavaScript finds every declaration before it runs the first line. A `var` starts as `undefined`, a function declaration is ready to call, and `let`, `const` and `class` throw if you touch them too early.',
    read: { title: 'Closures and hoisting', path: '/guides/javascript-closures' },
    questions: [
      {
        id: 'var-before-line',
        level: 'Easy',
        title: 'Reading a var before its line',
        code: `console.log(score);
var score = 10;
console.log(score);`,
        output: 'undefined\n10',
        wrong: ['10\n10', 'ReferenceError', 'null\n10'],
        why: 'JavaScript creates every `var` before it runs the first line, with the value `undefined`. Only the declaration moves up. The `= 10` happens where you wrote it, so the first log is too early to see it.',
      },
      {
        id: 'function-vs-expression',
        level: 'Easy',
        title: 'Function declaration vs. function expression',
        code: `console.log(add(2, 3));
console.log(typeof subtract);

function add(a, b) {
  return a + b;
}
var subtract = function (a, b) {
  return a - b;
};`,
        output: '5\nundefined',
        wrong: ['5\nfunction', 'undefined\nundefined', 'TypeError'],
        why: 'A function declaration is hoisted whole, so `add` works before its line. `subtract` is a `var` that gets a function later. At this point it is still `undefined`, and calling it would throw a TypeError.',
      },
      {
        id: 'let-dead-zone',
        level: 'Medium',
        title: 'typeof and the temporal dead zone',
        code: `console.log(typeof price);
let price = 5;`,
        output: 'ReferenceError',
        wrong: ['undefined', 'number', 'object'],
        why: 'The block already knows about `price`, but nobody can use it until its `let` line runs. That gap is called the temporal dead zone. `typeof` is safe on a name that was never declared, and it still throws here.',
      },
      {
        id: 'class-before-line',
        level: 'Medium',
        title: 'Using a class before its line',
        code: `const car = new Car('Fiat');
console.log(car.brand);

class Car {
  constructor(brand) {
    this.brand = brand;
  }
}`,
        output: 'ReferenceError',
        wrong: ['Fiat', 'undefined', 'TypeError'],
        why: 'A class behaves like `let`, not like a function declaration. Its name exists from the start of the block, but using it before the `class` line runs throws "Cannot access \'Car\' before initialization".',
      },
      {
        id: 'inner-var-shadows',
        level: 'Medium',
        title: 'A var inside a function hides the outer one',
        code: `var city = 'Paris';

function show() {
  console.log(city);
  var city = 'Rome';
  console.log(city);
}
show();`,
        output: 'undefined\nRome',
        wrong: ['Paris\nRome', 'Rome\nRome', 'ReferenceError'],
        why: 'The `var city` inside `show` makes a new variable for the whole function, including the lines above it. So the first log reads the inner `city`, which is still `undefined`. It never looks at Paris.',
      },
      {
        id: 'last-declaration-wins',
        level: 'Hard',
        title: 'Three functions with one name',
        code: `function run() {
  return value();

  function value() { return 1; }
  var value = function () { return 2; };
  function value() { return 3; }
}
console.log(run());`,
        output: '3',
        wrong: ['1', '2', 'TypeError'],
        why: 'Both function declarations are hoisted, and the later one replaces the earlier one, so `value` returns 3. The assignment that would make it return 2 sits after the `return`, so it never runs.',
      },
    ],
  },
  {
    id: 'closures',
    name: 'Scope and closures',
    rule: 'A function keeps the variables around it, and it reads their value when it runs, not when it was created. `let` and `const` belong to a block. `var` belongs to the whole function.',
    read: { title: 'JavaScript closures explained', path: '/guides/javascript-closures' },
    questions: [
      {
        id: 'block-scope',
        level: 'Easy',
        title: 'var and let in a block',
        code: `if (true) {
  var a = 1;
  let b = 2;
}
console.log(a);
console.log(typeof b);`,
        output: '1\nundefined',
        wrong: ['1\nnumber', 'undefined\nundefined', 'ReferenceError'],
        why: '`var` ignores the block, so `a` is still there after the `if`. `let` stays inside it, so out here `b` was never declared. `typeof` on a name that doesn\'t exist gives "undefined" and doesn\'t throw.',
      },
      {
        id: 'var-loop-timeout',
        level: 'Easy',
        title: 'setTimeout in a loop with var',
        code: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}`,
        output: '3\n3\n3',
        wrong: ['0\n1\n2', '1\n2\n3', '2\n2\n2'],
        why: 'There is only one `i`, and all three callbacks read it. They run after the loop has finished, and the loop only stops once `i` is 3.',
      },
      {
        id: 'let-loop-timeout',
        level: 'Easy',
        title: 'setTimeout in a loop with let',
        code: `for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}`,
        output: '0\n1\n2',
        wrong: ['3\n3\n3', '1\n2\n3', '0\n0\n0'],
        why: 'With `let`, each turn of the loop gets its own `i`. The callbacks still run after the loop, but each one kept a different variable.',
      },
      {
        id: 'closure-reads-latest',
        level: 'Easy',
        title: 'A closure reads the latest value',
        code: `let user = 'Ana';
const greet = () => \`Hi \${user}\`;
user = 'Ben';
console.log(greet());`,
        output: 'Hi Ben',
        wrong: ['Hi Ana', 'Hi undefined', 'ReferenceError'],
        why: 'The arrow function keeps the variable, not a copy of its value. It looks up `user` when you call it, and by then it is Ben.',
      },
      {
        id: 'two-counters',
        level: 'Medium',
        title: 'Two counters from one function',
        code: `function makeCounter() {
  let count = 0;
  return () => ++count;
}
const first = makeCounter();
const second = makeCounter();
first();
first();
console.log(first(), second());`,
        output: '3 1',
        wrong: ['3 4', '2 0', '1 1'],
        why: 'Every call to `makeCounter` creates a new `count`. `first` has been called three times by the end of the last line, and `second` only once.',
      },
      {
        id: 'accidental-global',
        level: 'Hard',
        title: 'let x = y = 5',
        code: `function start() {
  let x = y = 5;
}
start();
console.log(typeof x, typeof y);`,
        output: 'undefined number',
        wrong: ['undefined undefined', 'number number', 'ReferenceError'],
        why: 'This reads as `let x = (y = 5)`. Only `x` is declared. `y` was never declared, so assigning to it creates a global variable that outlives the function. In strict mode or a module, the same line throws a ReferenceError.',
      },
      {
        id: 'default-parameter-scope',
        level: 'Hard',
        title: 'A default parameter with its own scope',
        code: `function pick(size = 2, read = () => size) {
  var size = 3;
  return read();
}
console.log(pick());`,
        output: '2',
        wrong: ['3', 'undefined', 'SyntaxError'],
        why: 'When a function has default values, its parameters live in their own scope. The arrow function was created there, so it sees the parameter `size`, which is 2. The `var size` in the body is a second variable. Remove the word `var` and the answer becomes 3.',
      },
    ],
  },
  {
    id: 'this',
    name: 'The this keyword',
    rule: 'For a normal function, look at the call. `obj.method()` makes `this` the object before the dot, `new` makes it the new object, and a plain call leaves it `undefined` in strict mode. An arrow function has no `this` of its own and uses the one around it.',
    read: { title: "Fix 'this' in the course", path: '/course/fix-this' },
    questions: [
      {
        id: 'arrow-in-map',
        level: 'Easy',
        title: 'An arrow function inside a method',
        code: `const team = {
  name: 'Blue',
  players: ['Ana', 'Ben'],
  list() {
    return this.players.map((player) => player + ' ' + this.name);
  },
};
console.log(team.list().join(', '));`,
        output: 'Ana Blue, Ben Blue',
        wrong: ['Ana undefined, Ben undefined', 'Blue, Blue', 'TypeError'],
        why: '`team.list()` makes `this` the team. The arrow function has no `this` of its own, so inside `map` it uses the same one.',
      },
      {
        id: 'arrow-as-method',
        level: 'Easy',
        title: 'An arrow function as a method',
        code: `const counter = {
  count: 5,
  regular() {
    return this.count;
  },
  arrow: () => this.count,
};
console.log(counter.regular(), counter.arrow());`,
        output: '5 undefined',
        wrong: ['5 5', 'undefined undefined', 'undefined 5'],
        why: "The curly braces of an object don't create a new `this`. The arrow function uses the `this` from outside the object, which has no `count`. Use the `regular()` form for methods.",
      },
      {
        id: 'detached-method',
        level: 'Medium',
        title: 'Calling a method without its object',
        code: `'use strict';
const user = {
  name: 'Maya',
  isLost() {
    return this === undefined;
  },
};
const isLost = user.isLost;
console.log(user.isLost(), isLost());`,
        output: 'false true',
        wrong: ['false false', 'true true', 'TypeError'],
        why: 'It is the same function both times. What differs is the call. `user.isLost()` has an object before the dot, and `isLost()` has none, so in strict mode `this` is `undefined`.',
      },
      {
        id: 'destructured-method',
        level: 'Medium',
        title: 'Taking a method out of a class',
        code: `class Cart {
  items = 2;
  total() {
    return this.items;
  }
}
const { total } = new Cart();
console.log(total());`,
        output: 'TypeError',
        wrong: ['2', 'undefined', '0'],
        why: 'Destructuring takes the function and leaves the cart behind. Code in a class always runs in strict mode, so `this` is `undefined`, and reading `undefined.items` throws. This is why a class method passed as a callback often needs `bind` or an arrow function.',
      },
      {
        id: 'timeout-callback',
        level: 'Medium',
        title: 'this in a setTimeout callback',
        code: `const clock = {
  hour: 9,
  show() {
    setTimeout(function () {
      console.log(this.hour);
    }, 0);
  },
};
clock.show();`,
        output: 'undefined',
        wrong: ['9', 'null', 'ReferenceError'],
        why: 'The timer calls the function, not `clock`. In a browser `this` is then `window`, and in Node it is the timer object. Neither has an `hour`. With an arrow function as the callback, it would print 9.',
      },
      {
        id: 'bind-twice',
        level: 'Hard',
        title: 'Binding a function twice',
        code: `function who() {
  return this.name;
}
const bound = who.bind({ name: 'Ana' }).bind({ name: 'Ben' });
console.log(bound(), bound.call({ name: 'Cy' }));`,
        output: 'Ana Ana',
        wrong: ['Ben Cy', 'Ben Ben', 'Ana Cy'],
        why: 'The first `bind` wins for good. The function it returns ignores any `this` you give it later, whether that comes from another `bind`, `call` or `apply`.',
      },
      {
        id: 'constructor-returns',
        level: 'Hard',
        title: 'A constructor that returns something',
        code: `function Dog() {
  this.sound = 'woof';
  return { sound: 'meow' };
}
function Cat() {
  this.sound = 'purr';
  return 'hiss';
}
console.log(new Dog().sound, new Cat().sound);`,
        output: 'meow purr',
        wrong: ['woof purr', 'meow undefined', 'woof undefined'],
        why: 'If a constructor returns an object, `new` gives you that object in place of the new one. If it returns anything else, such as a string, the return value is ignored.',
      },
    ],
  },
  {
    id: 'coercion',
    name: 'Coercion and equality',
    rule: '`+` joins if either side is a string, and the other math operators turn both sides into numbers. `==` converts types before it compares, and `===` never does.',
    read: { title: 'JavaScript == vs. ===', path: '/guides/javascript-equality' },
    questions: [
      {
        id: 'plus-and-minus',
        level: 'Easy',
        title: 'Adding and subtracting a string',
        code: `console.log('5' + 3);
console.log('5' - 3);`,
        output: '53\n2',
        wrong: ['8\n2', '53\nNaN', '53\n53'],
        why: '`+` also joins strings, so 3 becomes "3" and you get "53". `-` only works on numbers, so "5" becomes 5.',
      },
      {
        id: 'plus-order',
        level: 'Easy',
        title: 'The order of plus signs',
        code: `console.log(1 + 2 + '3');
console.log('1' + 2 + 3);`,
        output: '33\n123',
        wrong: ['123\n123', '33\n15', '6\n6'],
        why: '`+` works from left to right. The first line adds 1 and 2 to get 3, then joins "3". The second line starts with a string, so everything after it is joined too.',
      },
      {
        id: 'typeof-values',
        level: 'Easy',
        title: 'Four typeof answers',
        code: `console.log(typeof null, typeof [], typeof NaN, typeof class {});`,
        output: 'object object number function',
        wrong: [
          'null array NaN class',
          'null object number function',
          'object array number function',
        ],
        why: '`typeof null` is "object", an old mistake in the language that can\'t be fixed without breaking websites. Arrays are objects, NaN is a number, and a class is a function. Use `Array.isArray` to spot an array.',
      },
      {
        id: 'nan-equality',
        level: 'Medium',
        title: 'Looking for NaN',
        code: `console.log(NaN === NaN);
console.log([NaN].includes(NaN));
console.log([NaN].indexOf(NaN));`,
        output: 'false\ntrue\n-1',
        wrong: ['true\ntrue\n0', 'false\nfalse\n-1', 'false\ntrue\n0'],
        why: "NaN is the one value that isn't equal to itself. `indexOf` compares with `===`, so it never finds NaN. `includes` treats NaN as equal to NaN, so it does.",
      },
      {
        id: 'or-vs-nullish',
        level: 'Medium',
        title: '|| vs. ??',
        code: `const volume = 0;
console.log(volume || 50, volume ?? 50);
console.log(null || 'none', null ?? 'none');`,
        output: '50 0\nnone none',
        wrong: ['0 0\nnone none', '50 50\nnone none', '0 50\nnull none'],
        why: '`||` takes the right side for any falsy value, and 0 is falsy. `??` takes it only for `null` and `undefined`, so a volume of 0 survives. Use `??` for defaults when 0 or an empty string is a real value.',
      },
      {
        id: 'chained-comparison',
        level: 'Medium',
        title: 'Comparing three numbers at once',
        code: `console.log(1 < 2 < 3);
console.log(3 > 2 > 1);`,
        output: 'true\nfalse',
        wrong: ['true\ntrue', 'false\nfalse', 'false\ntrue'],
        why: 'Each line runs from left to right. `1 < 2` is `true`, and then `true < 3` compares 1 with 3. `3 > 2` is also `true`, but then `true > 1` asks whether 1 is more than 1.',
      },
      {
        id: 'null-comparisons',
        level: 'Hard',
        title: 'Comparing null with 0',
        code: `console.log(null == undefined);
console.log(null == 0);
console.log(null >= 0);`,
        output: 'true\nfalse\ntrue',
        wrong: ['true\ntrue\ntrue', 'true\nfalse\nfalse', 'false\nfalse\ntrue'],
        why: 'With `==`, `null` equals only `null` and `undefined`, so it is not 0. `>=` follows a different rule and turns `null` into the number 0 first, so 0 >= 0 is true.',
      },
      {
        id: 'empty-array-equality',
        level: 'Hard',
        title: 'An empty array and false',
        code: `console.log([] == false);
console.log([] == ![]);
console.log(!![]);`,
        output: 'true\ntrue\ntrue',
        wrong: ['false\nfalse\ntrue', 'true\nfalse\ntrue', 'true\ntrue\nfalse'],
        why: 'For `==`, the empty array becomes an empty string, then 0, and `false` becomes 0 too. In the second line, `![]` is `false`, so it is the first line again. But an array is an object, and every object is truthy, so `!![]` is `true`.',
      },
      {
        id: 'adding-arrays',
        level: 'Hard',
        title: 'Adding two arrays',
        code: `console.log([1, 2] + [3, 4]);
console.log([] + {});`,
        output: '1,23,4\n[object Object]',
        wrong: ['1,2,3,4\n[object Object]', '[ 1, 2, 3, 4 ]\n{}', 'NaN\nNaN'],
        why: '`+` turns objects into strings. `[1, 2]` becomes "1,2" and `[3, 4]` becomes "3,4", with nothing between them. An empty array becomes an empty string, and a plain object becomes "[object Object]".',
      },
    ],
  },
  {
    id: 'arrays-objects',
    name: 'Arrays and objects',
    rule: 'Object keys are strings (or symbols), whatever you pass in. Array methods hand extra arguments to your callback, and several of them have a default that surprises people.',
    read: { title: 'Array Methods in the course', path: '/course/array-methods' },
    questions: [
      {
        id: 'default-sort',
        level: 'Easy',
        title: 'Sorting numbers without a compare function',
        code: `console.log([10, 9, 1, 100].sort());`,
        output: '[ 1, 10, 100, 9 ]',
        wrong: ['[ 1, 9, 10, 100 ]', '[ 100, 10, 9, 1 ]', '[ 10, 9, 1, 100 ]'],
        why: 'Without a compare function, `sort` compares values as text, and "100" comes before "9" the way "app" comes before "b". For numbers, write `.sort((a, b) => a - b)`.',
      },
      {
        id: 'foreach-returns',
        level: 'Easy',
        title: 'What forEach returns',
        code: `const doubled = [1, 2, 3].forEach((n) => n * 2);
console.log(doubled);`,
        output: 'undefined',
        wrong: ['[ 2, 4, 6 ]', '[ 1, 2, 3 ]', '6'],
        why: '`forEach` calls your function for each item and throws the results away. `map` is the one that collects them into a new array.',
      },
      {
        id: 'const-object',
        level: 'Easy',
        title: 'Changing a const object',
        code: `const user = { name: 'Ana' };
user.name = 'Ben';
console.log(user.name);
user = { name: 'Cy' };
console.log(user.name);`,
        output: 'Ben\nTypeError',
        wrong: ['TypeError', 'Ben\nCy', 'Ana\nTypeError'],
        why: '`const` stops you from pointing the name at something else. It doesn\'t protect what is inside the object. So the first change works, and the second one throws "Assignment to constant variable".',
      },
      {
        id: 'array-length',
        level: 'Medium',
        title: 'Writing past the end of an array',
        code: `const list = [1, 2, 3];
list[5] = 6;
console.log(list.length);
list.length = 2;
console.log(list);`,
        output: '6\n[ 1, 2 ]',
        wrong: ['4\n[ 1, 2 ]', '6\n[ 1, 2, 3 ]', 'TypeError'],
        why: '`length` is one more than the highest index, so writing to index 5 makes it 6 and leaves two holes. Setting `length` to a smaller number cuts the rest off.',
      },
      {
        id: 'map-parseint',
        level: 'Medium',
        title: 'map with parseInt',
        code: `console.log(['1', '2', '3'].map(parseInt));`,
        output: '[ 1, NaN, NaN ]',
        wrong: ['[ 1, 2, 3 ]', '[ NaN, NaN, NaN ]', '[ 1, 2, NaN ]'],
        why: '`map` passes the item and its index, and `parseInt` reads the second argument as the number base. Base 0 means "decide for me" and gives 1. Base 1 doesn\'t exist, and "3" isn\'t a digit in base 2. Use `.map(Number)`.',
      },
      {
        id: 'object-as-key',
        level: 'Medium',
        title: 'Using objects as keys',
        code: `const ana = { id: 1 };
const ben = { id: 2 };
const scores = {};
scores[ana] = 10;
scores[ben] = 20;
console.log(scores[ana]);`,
        output: '20',
        wrong: ['10', 'undefined', 'TypeError'],
        why: 'An object key has to be a string, so both `ana` and `ben` turn into "[object Object]". That is one key, and the second write replaces the first. A `Map` keeps objects as separate keys.',
      },
      {
        id: 'key-order',
        level: 'Medium',
        title: 'The order of object keys',
        code: `const prices = { b: 5, 2: 6, a: 7, 1: 8 };
console.log(Object.keys(prices).join(' '));`,
        output: '1 2 b a',
        wrong: ['b 2 a 1', '1 2 a b', 'b a 1 2'],
        why: 'Keys that look like whole numbers come first, from small to large. The other string keys follow in the order you added them.',
      },
      {
        id: 'shared-fill',
        level: 'Medium',
        title: 'Filling an array with an array',
        code: `const grid = Array(3).fill([]);
grid[0].push('x');
console.log(grid[0].length, grid[2].length);`,
        output: '1 1',
        wrong: ['1 0', '3 0', '3 3'],
        why: '`fill` puts the same array in all three places, so a change to one row shows up in every row. To get separate rows, write `Array.from({ length: 3 }, () => [])`.',
      },
      {
        id: 'map-over-holes',
        level: 'Hard',
        title: 'map on an empty Array(3)',
        code: `let calls = 0;
Array(3).map(() => calls++);
[...Array(3)].map(() => calls++);
console.log(calls);`,
        output: '3',
        wrong: ['0', '6', '1'],
        why: '`Array(3)` has a length of 3 but no items, only holes, and `map` skips holes. Spreading it creates three real items that hold `undefined`, so the second `map` runs three times.',
      },
    ],
  },
  {
    id: 'prototypes',
    name: 'Prototypes and classes',
    rule: "When an object doesn't have a property, JavaScript looks at its prototype, then at the prototype's prototype, and so on. Writing to a property always changes the object itself.",
    read: { title: 'The prototype chain explained', path: '/guides/javascript-prototypes' },
    questions: [
      {
        id: 'static-field',
        level: 'Easy',
        title: 'A static field on a class',
        code: `class User {
  static count = 3;
}
const user = new User();
console.log(typeof User, User.count, user.count);`,
        output: 'function 3 undefined',
        wrong: ['class 3 3', 'function 3 3', 'object 3 undefined'],
        why: "A class is a function, so `typeof` says so. A static field belongs to the class itself, and instances don't get it.",
      },
      {
        id: 'object-create',
        level: 'Medium',
        title: 'Own and inherited properties',
        code: `const base = { x: 1 };
const child = Object.create(base);
child.y = 2;
console.log(Object.keys(child).length, 'x' in child, child.hasOwnProperty('x'));`,
        output: '1 true false',
        wrong: ['2 true true', '1 false false', '2 true false'],
        why: '`child` has only `y`. It can still read `x` through its prototype. `in` checks the whole chain, while `Object.keys` and `hasOwnProperty` look only at the object itself.',
      },
      {
        id: 'shared-prototype-array',
        level: 'Medium',
        title: 'An array on the prototype',
        code: `function Cart() {}
Cart.prototype.items = [];

const first = new Cart();
const second = new Cart();
first.items.push('book');
console.log(second.items.length);`,
        output: '1',
        wrong: ['0', 'undefined', 'TypeError'],
        why: 'Neither cart has its own `items`, so both find the one array on the prototype. `push` changes that shared array. Set `this.items = []` in the constructor to give each cart its own.',
      },
      {
        id: 'replaced-prototype',
        level: 'Hard',
        title: 'Replacing a prototype',
        code: `function Car() {}
const first = new Car();
Car.prototype = { wheels: 4 };
const second = new Car();
console.log(first.wheels, second.wheels);`,
        output: 'undefined 4',
        wrong: ['4 4', 'undefined undefined', '4 undefined'],
        why: 'An object gets its prototype when it is created. `first` keeps the old one, and only objects made afterward get the new one. Adding a property to the old prototype, as in `Car.prototype.wheels = 4`, would have reached both.',
      },
      {
        id: 'field-after-super',
        level: 'Hard',
        title: 'A method called from the parent constructor',
        code: `class Animal {
  constructor() {
    this.speak();
  }
  speak() {
    console.log('...');
  }
}
class Dog extends Animal {
  sound = 'woof';
  speak() {
    console.log(this.sound);
  }
}
new Dog().speak();`,
        output: 'undefined\nwoof',
        wrong: ['woof\nwoof', '...\nwoof', 'TypeError'],
        why: 'The parent constructor runs first and calls the `speak` of `Dog`. The fields of `Dog` are only set after the parent has finished, so `sound` is still `undefined`. By the second call it is there.',
      },
    ],
  },
  {
    id: 'promises',
    name: 'Promises and the event loop',
    rule: 'Normal code runs to the end first. Then every waiting promise callback runs. Then one timer runs, and the promise callbacks get another turn.',
    read: { title: 'The event loop explained', path: '/guides/javascript-event-loop' },
    questions: [
      {
        id: 'timer-vs-promise',
        level: 'Easy',
        title: 'setTimeout vs. a promise',
        code: `console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');`,
        output: 'A\nD\nC\nB',
        wrong: ['A\nB\nC\nD', 'A\nD\nB\nC', 'A\nC\nD\nB'],
        why: 'A and D are normal code, so they go first. Promise callbacks run as soon as that code is done, before any timer, even a timer of 0.',
      },
      {
        id: 'executor-is-sync',
        level: 'Easy',
        title: 'Code inside new Promise',
        code: `new Promise((resolve) => {
  console.log(1);
  resolve();
  console.log(2);
}).then(() => console.log(3));
console.log(4);`,
        output: '1\n2\n4\n3',
        wrong: ['1\n2\n3\n4', '4\n1\n2\n3', '1\n4\n3\n2'],
        why: "The function you give to `new Promise` runs right away, and `resolve()` doesn't stop it, so 1 and 2 come first. The `then` callback always waits until the current code has finished.",
      },
      {
        id: 'async-returns-promise',
        level: 'Easy',
        title: 'What an async function returns',
        code: `async function getNumber() {
  return 7;
}
const result = getNumber();
console.log(result === 7, result instanceof Promise);`,
        output: 'false true',
        wrong: ['true false', 'true true', 'false false'],
        why: 'An async function always returns a promise. The 7 is inside it, and you get it out with `await` or `then`.',
      },
      {
        id: 'code-after-await',
        level: 'Medium',
        title: 'What runs after await',
        code: `async function load() {
  console.log('start');
  await null;
  console.log('end');
}
load();
console.log('after');`,
        output: 'start\nafter\nend',
        wrong: ['start\nend\nafter', 'after\nstart\nend', 'start\nafter'],
        why: 'An async function runs like any other until its first `await`. There it pauses and the caller carries on, even when there is nothing to wait for. The rest runs as a promise callback.',
      },
      {
        id: 'then-without-function',
        level: 'Medium',
        title: 'Passing a value to then',
        code: `Promise.resolve(1)
  .then(2)
  .then((value) => value + 1)
  .then((value) => console.log(value));`,
        output: '2',
        wrong: ['3', '1', 'NaN'],
        why: '`then` expects a function. Anything else is ignored, and the value goes through unchanged. So the 1 skips `.then(2)` and becomes 2 in the next step.',
      },
      {
        id: 'after-catch',
        level: 'Medium',
        title: 'then after catch',
        code: `Promise.reject('no')
  .catch((reason) => reason + '!')
  .then((value) => console.log(value))
  .catch(() => console.log('caught'));`,
        output: 'no!',
        wrong: ['caught', 'no', 'no!\ncaught'],
        why: 'Once `catch` has handled the problem, the chain is healthy again. Whatever `catch` returns is passed to the next `then`. The last `catch` has nothing to do.',
      },
      {
        id: 'two-chains',
        level: 'Medium',
        title: 'Two promise chains',
        code: `Promise.resolve()
  .then(() => console.log(1))
  .then(() => console.log(2));
Promise.resolve()
  .then(() => console.log(3))
  .then(() => console.log(4));`,
        output: '1\n3\n2\n4',
        wrong: ['1\n2\n3\n4', '1\n3\n4\n2', '3\n4\n1\n2'],
        why: 'Only the first callback of each chain is ready at the start, so the queue holds 1 and 3. The second `then` of a chain joins the queue after the first one has run, so the chains take turns.',
      },
      {
        id: 'promise-between-timers',
        level: 'Hard',
        title: 'A promise inside a timer',
        code: `setTimeout(() => {
  console.log('timer 1');
  Promise.resolve().then(() => console.log('promise'));
}, 0);
setTimeout(() => console.log('timer 2'), 0);`,
        output: 'timer 1\npromise\ntimer 2',
        wrong: [
          'timer 1\ntimer 2\npromise',
          'promise\ntimer 1\ntimer 2',
          'timer 2\ntimer 1\npromise',
        ],
        why: 'Timers run one at a time, and waiting promise callbacks run after each one. So the promise gets in before the second timer. Browsers do this, and so does Node since version 11.',
      },
      {
        id: 'async-foreach',
        level: 'Hard',
        title: 'forEach with an async callback',
        code: `async function run() {
  [3, 1, 2].forEach(async (n) => {
    await null;
    console.log(n);
  });
  console.log('done');
}
run();`,
        output: 'done\n3\n1\n2',
        wrong: ['3\n1\n2\ndone', 'done\n1\n2\n3', '1\n2\n3\ndone'],
        why: '`forEach` ignores the promises its callback returns, so it doesn\'t wait. All three callbacks pause at `await`, "done" prints, and then they carry on in order. Use `for...of` with `await` when you need to wait for each one.',
      },
      {
        id: 'async-await-order',
        level: 'Hard',
        title: 'The classic async/await order question',
        code: `async function first() {
  console.log('first start');
  await second();
  console.log('first end');
}
async function second() {
  console.log('second');
}

console.log('script start');
setTimeout(() => console.log('timer'), 0);
first();
Promise.resolve().then(() => console.log('promise'));
console.log('script end');`,
        output: 'script start\nfirst start\nsecond\nscript end\nfirst end\npromise\ntimer',
        wrong: [
          'script start\nfirst start\nsecond\nfirst end\nscript end\npromise\ntimer',
          'script start\nfirst start\nsecond\nscript end\npromise\nfirst end\ntimer',
          'script start\nscript end\nfirst start\nsecond\nfirst end\npromise\ntimer',
        ],
        why: 'Take the normal code first: script start, first start, second, script end. `await second()` calls `second` right away and only then pauses, so "first end" joined the promise queue before "promise" did. The timer is last.',
      },
    ],
  },
  {
    id: 'copies',
    name: 'Spread and copies',
    rule: 'Spread copies one level. Anything nested inside is shared between the original and the copy. Passing an object to a function passes a reference to the same object.',
    read: { title: 'Deep copy vs. shallow copy', path: '/guides/javascript-deep-clone' },
    questions: [
      {
        id: 'shallow-spread',
        level: 'Easy',
        title: 'Changing a spread copy',
        code: `const original = { name: 'Ana', tags: ['a'] };
const copy = { ...original };
copy.name = 'Ben';
copy.tags.push('b');
console.log(original.name, original.tags.length);`,
        output: 'Ana 2',
        wrong: ['Ana 1', 'Ben 2', 'Ben 1'],
        why: 'The copy has its own `name`, so changing it leaves the original alone. But both objects point to the same `tags` array. Use `structuredClone(original)` to copy the nested parts too.',
      },
      {
        id: 'object-argument',
        level: 'Easy',
        title: 'Changing an object inside a function',
        code: `function reset(user) {
  user.age = 0;
  user = { age: 99 };
}
const person = { age: 30 };
reset(person);
console.log(person.age);`,
        output: '0',
        wrong: ['99', '30', 'undefined'],
        why: "`user` starts out pointing to the same object as `person`, so setting `age` changes that object. The next line only points the local name `user` at a new object. `person` doesn't notice.",
      },
      {
        id: 'spread-undefined',
        level: 'Medium',
        title: 'Spreading undefined over a default',
        code: `const defaults = { size: 10, color: 'red' };
const options = { color: undefined };
console.log({ ...defaults, ...options });`,
        output: '{ size: 10, color: undefined }',
        wrong: ["{ size: 10, color: 'red' }", '{ size: 10 }', '{ color: undefined }'],
        why: 'Spread copies every own property, and `color` is there even though its value is `undefined`. The later spread wins. Default values in destructuring behave differently: they do step in for `undefined`.',
      },
      {
        id: 'destructuring-defaults',
        level: 'Medium',
        title: 'Default values in destructuring',
        code: `const { a = 1, b = 2, c: d = 3 } = { a: null, b: undefined };
console.log(a, b, d);`,
        output: 'null 2 3',
        wrong: ['1 2 3', 'null undefined 3', 'ReferenceError'],
        why: 'A default is used only when the value is `undefined` or missing. `null` counts as a real value. `c: d = 3` means "take `c`, call it `d`, and use 3 if it isn\'t there".',
      },
      {
        id: 'frozen-object',
        level: 'Medium',
        title: 'Changing a frozen object',
        code: `const config = Object.freeze({ port: 80, db: { name: 'main' } });
config.port = 90;
config.db.name = 'test';
console.log(config.port, config.db.name);`,
        output: '80 test',
        wrong: ['90 test', '80 main', '90 main'],
        why: '`Object.freeze` protects only the first level, so the nested `db` can still change. The write to `port` is ignored here. In strict mode or a module, it throws a TypeError.',
      },
    ],
  },
  {
    id: 'generators',
    name: 'Generators',
    rule: 'Calling a generator function runs none of its code. Each `next()` runs it up to the next `yield`.',
    read: {
      title: 'JavaScript interview questions',
      path: '/course/javascript-interview-questions',
    },
    questions: [
      {
        id: 'generator-is-lazy',
        level: 'Medium',
        title: 'When a generator starts',
        code: `function* steps() {
  console.log('begin');
  yield 1;
  console.log('middle');
  yield 2;
}
const iterator = steps();
console.log('made');
console.log(iterator.next().value);`,
        output: 'made\nbegin\n1',
        wrong: ['begin\nmade\n1', 'made\n1', 'made\nbegin\nmiddle\n1'],
        why: 'Calling `steps()` only gives you an iterator. The code starts at the first `next()` and stops at the first `yield`, so "middle" is never printed.',
      },
      {
        id: 'generator-input',
        level: 'Hard',
        title: 'Sending values into a generator',
        code: `function* add() {
  const a = yield;
  const b = yield;
  return a + b;
}
const sum = add();
sum.next(1);
sum.next(2);
console.log(sum.next(3).value);`,
        output: '5',
        wrong: ['3', '6', 'NaN'],
        why: 'The value you pass to `next` becomes the result of the `yield` where the generator is paused. At the first `next(1)` nothing is paused yet, so the 1 is lost. Then `a` is 2 and `b` is 3.',
      },
    ],
  },
];

export const outputQuestions = outputTopics.flatMap((topic) =>
  topic.questions.map((question) => ({ ...question, topic })),
);

/** The four choices in alphabetical order, which gives nothing away. */
export const outputChoices = ({ output, wrong }: OutputQuestion) => [output, ...wrong].sort();
