// // frequency count in the string

#include <iostream>
#include <string>
#include <sstream>
using namespace std;

// void frequency(string str)
// {
//     int count[256] = {0};
//     for (int i = 0; i < str.length(); i++)
//     {
//         count[str[i]]++;
//     }
//     for (int i = 0; i < 256; i++)
//     {
//         if (count[i] != 0)
//         {
//             cout << (char)i << " : " << count[i] << endl;
//         }
//     }
// }

// int main()
// {
//     string str;
//     cout << "Enter a string: ";
//     getline(cin, str);
//     frequency(str);
//     return 0;
// }

int countWords(string s){
    stringstream ss(s);
    string word;
    int count = 0;
    while (ss >> word) {
        count++;
    }
    return count;
}
int main(){
    string s="Hello, this is a sample string with several words.";
    int wordCount = countWords(s);
    cout << "Number of words: " << wordCount << endl;
    return 0;   
}