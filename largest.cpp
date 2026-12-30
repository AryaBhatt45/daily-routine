#include <bits/stdc++.h>

using namespace std;

int largest(vector<int> &arr)
{
    int n = arr.size();
    int max = arr[0];
    for (int i = 1; i < n; i++)
    {
        if (arr[i] > max)
        {
            max = arr[i];
        }
    }
    return max;
}

int secondLargest(vector<int> &arr)
{
    int secondLargest = -1;
    int largest = arr[0];
    for (int i = 1; i < arr.size(); i++)
    {
        if (arr[i] > largest)
        {
            secondLargest = largest;
            largest = arr[i];
        }
        else if (arr[i] > secondLargest && arr[i] != largest)
        {
            secondLargest = arr[i];
        }
    }
    return secondLargest;
}

int findSmallest(vector<int> &arr)
{
    // int n = arr.size();
    // int min = arr[0];
    // for (int i = 1; i < n; i++)
    // {
    //     if (arr[i] < min)
    //     {
    //         min = arr[i];
    //     }
    // }
    // return min;
    sort(arr.begin(), arr.end());
    int smallest = arr[0];
    return smallest;
}
int removeDuplicates(vector<int> &arr)
{
    set<int> st;
    for (int i = 0; i < arr.size(); i++)
    {
        st.insert(arr[i]);
    }
    arr.assign(st.begin(), st.end());
    return arr.size();
}


int main()
{
    vector<int> arr = {2, 5, 6, 1, 2, 4, 9};
    // cout << "Largest element is : " << largest(arr) << endl;
    // cout << "Second largest element is : " << secondLargest(arr) << endl;
    cout << "Smallest element is : " << findSmallest(arr) << endl;
    cout << "Array after removing duplicates : ";
    int newSize = removeDuplicates(arr);
    for (int i = 0; i < newSize; i++)
    {
        cout << arr[i] << " ";
    }
    cout << endl;
    return 0;
}