#include <bits/stdc++.h>
using namespace std;

double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
    int n = nums1.size();
    int m = nums2.size();
    vector<int> merged;
    for(int i = 0; i < n; i++) {
        merged.push_back(nums1[i]);
    }
    for(int i = 0; i < m; i++) {
        merged.push_back(nums2[i]);
    }
    sort(merged.begin(), merged.end());
    int totalSize = n + m;
    if(totalSize % 2 == 0) {
        return (merged[totalSize / 2 - 1] + merged[totalSize / 2]) / 2.0;
    } else {
        return merged[totalSize / 2];
    }
}

int main() {
    vector<int> nums1 = {1, 3};
    vector<int> nums2 = {2};
    double median = findMedianSortedArrays(nums1, nums2);
    cout << "Median: " << median << endl; // Output: Median: 2.0
    return 0;
}