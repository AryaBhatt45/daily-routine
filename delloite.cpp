#include <iostream>
#include <vector>

using namespace std;

bool twoSum(vector<int> &arr, int n, int target)
{
    int left = 0;
    int right = n - 1;
    while (left < right)
    {
        int sum = arr[left] + arr[right];
        if (sum == target)
        {
            return true;
        }
        else if (sum < target)
        {
            left++;
        }
        else
        {
            right--;
        }
    }
    return false;
}

int main()
{
    vector<int> arr = {2, 7, 11, 15};
    int n = arr.size();
    int target = 9;

    if (twoSum(arr, n, target))
    {
        cout << "Found" <<" "<<target<< endl;
    }
    else
    {
        cout << "Not Found" << endl;
    }
    return 0;
}