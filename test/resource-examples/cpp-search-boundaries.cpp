#include <cassert>
#include <climits>
void checks() {
    vector<vector<int>> inputs = {{INT_MIN, 0, INT_MAX}};
    for (int size = 0; size <= 5; ++size) {
        int combinations = 1;
        for (int i = 0; i < size; ++i) combinations *= 3;
        for (int code = 0; code < combinations; ++code) {
            vector<int> values;
            for (int i = 0, rest = code; i < size; ++i, rest /= 3) values.push_back(rest % 3 - 1);
            sort(values.begin(), values.end());
            inputs.push_back(values);
        }
    }
    for (auto& values : inputs) for (int target : {INT_MIN, -2, -1, 0, 1, 2, INT_MAX}) {
        int below = 0, atMost = 0;
        optional<int> last;
        for (int value : values) {
            if (value < target) ++below;
            if (value <= target) { ++atMost; last = value; }
        }
        assert(lowerBound(values, target) == below);
        assert(upperBound(values, target) == atMost);
        assert(lower_bound(values.begin(), values.end(), target) - values.begin() == below);
        assert(upper_bound(values.begin(), values.end(), target) - values.begin() == atMost);
        assert(lastAtMost(values, target) == last);
        const vector<int> range = below == atMost ? vector<int>{-1, -1} : vector<int>{below, atMost - 1};
        assert(searchRange(values, target) == range);
    }
    // The claims the page makes in its table and text.
    const vector<int> v = {1, 3, 3, 3, 5, 8};
    const vector<vector<int>> table = {{3, 1, 4}, {5, 4, 5}, {4, 4, 4}, {0, 0, 0}, {9, 6, 6}};
    for (const auto& row : table) assert(lowerBound(v, row[0]) == row[1] && upperBound(v, row[0]) == row[2]);
    assert(lower_bound(v.begin(), v.end(), 3, [](int a, int b) { return a <= b; }) - v.begin() == 4);
    const set<int, greater<int>> down = {9, 5, 2};
    assert(*down.lower_bound(6) == 5 && *down.lower_bound(5) == 5);
    const auto [first, last] = equal_range(v.begin(), v.end(), 3);
    assert(last - first == 3);
    const int nums[] = {1, 3, 5};
    assert(lower_bound(nums, nums + 3, 4) - nums == 2);
}
