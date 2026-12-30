#include <bits/stdc++.h>
using namespace std;

int reverse( int n) {
    int reversed = 0;   
   
    while(n>0){
        int digit= n%10;
        reversed= reversed*10 + digit;
        n/=10;
    }
    return reversed;
}

bool isArmstrang(int n){
    int original=n;
    int sum=0;
    while(n>0){
        int digit= n%10;
        sum= sum+digit*digit*digit;
        n=n/10;
    }
     return sum==original;
}


int fib(int n){
    if(n<=1){
        return n;
    }
      return fib(n-1) +fib(n-2);
}


long long factorial(int n){
    if(n==0 || n==1){
        return 1;
    }
    return n*factorial(n-1);
}



int main() {
    int n;
    cout << "Enter a number: ";
    cin >> n;
    cout << " fib : " << fib(n) << endl;
    cout << " factorial : " << factorial(n) << endl;
    return 0;
}