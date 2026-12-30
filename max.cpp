#include <bits/stdc++.h>
using namespace std;

int maxSubArray(vector<int> &arr)
{
    int n = arr.size();
    int currSum = 0;
    int maxSum = INT_MIN;
    for (int i = 0; i < n; i++)
    {
        currSum += arr[i];
        maxSum = max(currSum, maxSum);
        if (currSum < 0)
        {
            currSum = 0;
        }
    }
    return maxSum;
}

int main()
{
    vector<int> arr = {1, 3, 2, 4, 6, 5};
   int ans = maxSubArray(arr);
   cout << "The maximum sum of a contiguous subarray is: " << ans << endl;
    return 0;
}