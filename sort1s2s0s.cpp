#include<bits/stdc++.h>
using namespace std;

void sort1s2s0s(vector<int> &arr, int n)
{
    int low = 0, mid = 0, high = n - 1;
    while (mid <= high)
    {
        switch (arr[mid])
        {
        case 0:
            swap(arr[low++], arr[mid++]);
            break;
        case 1:
            mid++;
            break;
        case 2:
            swap(arr[mid], arr[high--]);
            break;
        }
    }
}

int main()
{
    vector<int> arr = {0, 1, 2, 0, 1, 2, 1, 0};
    int n = arr.size();
    sort1s2s0s(arr, n);
    cout << "Sorted array: ";
    for (int i = 0; i < n; i++)
        cout << arr[i] << " ";
    cout << endl;
    return 0;
}
    