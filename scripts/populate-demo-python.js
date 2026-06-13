import path from 'node:path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { writeFileSync } from 'fs';
import { demoFolder } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const pythonFiles = {
  'ForLoop.py': `for i in range(10):
print(i)

arr=[1,2,3,4,5]
for j in range(len(arr)):
    print(arr[j])

for value in arr:
    print(value)

[print(x) for x in arr]
`,

  'IfElse.py': `x=5
if x>10:
    print("big")
else:
    if x>5:
        print("medium")
    else:
        if x==5:
            print("five")
        else:
            print("small")

if x>=0 and x<=10:
    print("in range")
elif x<0:
    print("negative")
`,

  'Functions.py': `def greet(name,greeting="Hello"):
    return greeting+", "+name+"!"

def add(a,b):
    return a+b

def nested(x):
    if x>0:
        def inner(y):
            return y*y
        return inner(x)
    else:
        return 0

print(greet("World"))
print(add(1,2))
print(nested(5))

def bad_func(  x,y  ,z=10 ):
    return x+y*z

print(bad_func(1, 2,3))
`,

  'Classes.py': `class Animal:
    def __init__(self,name,age):
        self.name=name
        self.age=age
    def speak(self):
        pass

class Dog(Animal):
    def __init__(self,name,age,breed):
        super().__init__(name,age)
        self.breed=breed
    def speak(self):
        return "Woof!"

class Cat(Animal):
    def speak(self):
        return "Meow!"

dog=Dog("Buddy",3,"Labrador")
print(dog.name,dog.age,dog.breed)
print(dog.speak())
`,

  'Fluent.py': `class Calculator:
    def __init__(self,value=0):
        self.result=value
    def add(self,num):
        self.result=self.result+num
        return self
    def subtract(self,num):
        self.result=self.result-num
        return self
    def multiply(self,num):
        self.result=self.result*num
        return self
    def divide(self,num):
        if num==0:
            raise ValueError("Division by zero")
        self.result=self.result/num
        return self
    def get_result(self):
        return self.result

calc=Calculator(10)
result=calc.add(5).multiply(2).subtract(3).get_result()
print(result)
`,

  'Algorithms.py': `import sys
from typing import List,Dict,Optional

def fibonacci(n:int)->List[int]:
    if n<=0:
        return []
    elif n==1:
        return [0]
    seq=[0,1]
    for i in range(2,n):
        seq.append(seq[i-1]+seq[i-2])
    return seq

def binary_search(arr:List[int],target:int)->Optional[int]:
    left=0
    right=len(arr)-1
    while left<=right:
        mid=(left+right)//2
        if arr[mid]==target:
            return mid
        elif arr[mid]<target:
            left=mid+1
        else:
            right=mid-1
    return None

numbers=fibonacci(15)
print(numbers)
index=binary_search(numbers,55)
print(f"Index: {index}")
`
};

for (const [filename, content] of Object.entries(pythonFiles)) {
  const filePath = path.join(demoFolder, filename);
  writeFileSync(filePath, content);
  console.log(`Written: ${filename}`);
}

console.log('Python demo files populated successfully.');
