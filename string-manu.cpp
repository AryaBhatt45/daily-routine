#include <bits/stdc++.h>
using namespace std;

bool isPalindrome(string s){
    string cleaned="";
    for(char c:s){
        if(isalnum(c)){
            cleaned+=tolower(c);
        }
    }
    string rev= cleaned;
    reverse(rev.begin() , rev.end());
    return cleaned == rev;
}

int main() {
    string s = "A man, a plan, a canal: Panama";
    bool result = isPalindrome(s);
    cout << "The result is: " << result << endl;
    return 0;
}