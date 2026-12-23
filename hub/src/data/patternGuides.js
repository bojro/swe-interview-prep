// Pattern guides for the 18 NeetCode 150 sections.
// Rendered as a collapsible block above each section on /swe.
// Section IDs match neetcodeSections (s1..s18).
//
// Philosophy (revamped Jun 12 2026):
//   These are LEARNING TOOLS. Each guide teaches the technique as a named
//   pattern: definition, signals to recognize it, an annotated walkthrough
//   in Python you can trace line by line, common variants, edge cases,
//   mistakes, complexity, and a one-line recap.
//
//   Code blocks are CONCRETE AND RUNNABLE - real code on a generic example
//   of the technique, not abstract skeletons. Comments explain WHY at each
//   load-bearing step, because the why is what transfers to a new problem.
//
//   Counting is done with plain dicts, not collections.Counter. In an
//   interview, the counting loop IS part of showing your work, and the
//   plain-dict idiom generalizes (counts.get(x, 0) + 1 works for any
//   accumulation, not just frequency). defaultdict and deque stay: deque
//   is the correct BFS/window tool and defaultdict(list) is standard for
//   adjacency lists and grouping.

export const patternGuides = {
  s1: {
    id: 's1',
    pattern: 'Arrays & Hashing',
    readMinutes: 8,
    definition:
      "Trade O(n) space for O(1) average lookup: build a set or dict in one pass, then answer 'have I seen this?' / 'how many?' / 'where?' instantly instead of rescanning. Turns O(n^2) brute force into O(n). This is the base layer of FAANG screening - more than half of all warmups live here.",
    signals: [
      'Find duplicates / first repeat / any repeat',
      'Group items by some derived key (anagrams, normalized forms)',
      'Count occurrences / frequency / top K frequent',
      '"Does X exist?" asked many times over the same data',
      'Find a pair satisfying an arithmetic constraint (sum, difference)',
      'Subarray-sum questions ("how many subarrays sum to k")',
    ],
    pythonTemplate: `# COUNTING WITH A PLAIN DICT - the foundation idiom
# .get(x, 0) supplies the default so the first occurrence needs no special case.
# This idiom generalizes to any accumulation: sums, lists, max-so-far.
counts = {}
for x in arr:
    counts[x] = counts.get(x, 0) + 1

# MEMBERSHIP: set when you only need "is it there?",
# dict when you also need a payload (index, count, first position).
seen = set(arr)                  # O(1) avg lookup: x in seen

# COMPLEMENT LOOKUP - find a pair summing to target, one pass, O(n)
# The reframe: instead of searching forward for a partner (O(n) each time),
# ask "has my partner already walked past?" - an O(1) dict lookup.
def pair_with_sum(arr, target):
    first_index = {}                       # value -> index where first seen
    for i, x in enumerate(arr):
        need = target - x                  # the exact partner x requires
        if need in first_index:            # check BEFORE inserting x:
            return first_index[need], i    # otherwise x could match itself
        first_index[x] = i                 # insert AFTER the check
    return None

# GROUP BY DERIVED KEY - e.g. cluster words that are anagrams
# The key must satisfy: two items get the SAME key iff they belong together.
# sorted() canonicalizes an anagram class; tuple() makes it hashable.
from collections import defaultdict
def group_anagrams(words):
    groups = defaultdict(list)
    for w in words:
        groups[tuple(sorted(w))].append(w)
    return list(groups.values())

# TOP-K FREQUENT VIA BUCKET SORT - O(n), beats sorting and beats a heap
# Insight: a count can never exceed len(arr), so counts themselves can be
# bucket indices. Walk buckets from the highest count down.
def top_k_frequent(arr, k):
    counts = {}
    for x in arr:
        counts[x] = counts.get(x, 0) + 1
    buckets = [[] for _ in range(len(arr) + 1)]   # buckets[c] = values seen c times
    for val, c in counts.items():
        buckets[c].append(val)
    out = []
    for c in range(len(arr), 0, -1):              # highest frequency first
        for val in buckets[c]:
            out.append(val)
            if len(out) == k:
                return out
    return out

# PREFIX-SUM + HASH - count subarrays summing to k, O(n)
# Reframe: sum(arr[j..i]) == k  <=>  prefix[i] - prefix[j] == k
#                              <=>  prefix[j] == prefix[i] - k.
# So at each i, ask "how many earlier prefixes equal running - k?"
def count_subarrays_summing_to(arr, k):
    prefix_counts = {0: 1}        # the empty prefix - lets a subarray start at 0
    running = 0
    total = 0
    for x in arr:
        running += x
        total += prefix_counts.get(running - k, 0)         # query BEFORE insert
        prefix_counts[running] = prefix_counts.get(running, 0) + 1
    return total`,
    variants: [
      'Plain-dict frequency map; bucket sort or heap on its items for top K',
      'defaultdict(list) for grouping by a derived key',
      'set for "exists?"; dict for "where?" / "how many?" with payload',
      'sorted tuple OR tuple of 26 char-counts as the anagram-class key',
      'Prefix sum + hash for subarray-sum-shape problems (count, exists, longest)',
    ],
    edgeCases: [
      'Empty array - return [] / 0 / default, do not crash',
      'Single element - cannot form a pair',
      'Negative numbers and zero - dicts handle them; prefix sums can revisit values',
      'Duplicate values - decide whether to count occurrences or dedup first',
      'Keys must be hashable - convert list keys to tuple',
    ],
    complexity: { time: 'O(n) typical; O(n) even for top-K via buckets', space: 'O(n) for the hash' },
    mistakes: [
      'Complement lookup: inserting before checking - an element pairs with itself',
      'Using a list as a dict key - TypeError; convert to tuple',
      'Prefix-sum counting: forgetting the {0: 1} seed - misses subarrays starting at index 0',
      'Reaching for counts.most_common() in an interview - the expected answer is a heap or bucket sort; showing the work matters',
      '"in dict" checks keys, not values - value membership is O(n) via dict.values()',
    ],
    cheatSheet:
      "Trade space for time. set for 'exists?', dict for 'where?' and 'how many?' (counts.get(x, 0) + 1), defaultdict(list) for 'group by'. Build the hash in one pass; query before insert. Pair problems: store what you've seen, look up the complement. Subarray sums: prefix[i] - prefix[j] reframe with a {0: 1} seed.",
  },

  s2: {
    id: 's2',
    pattern: 'Two Pointers',
    readMinutes: 7,
    definition:
      'Two indices moving over an array (toward each other, in tandem, or one per input) so that each step provably discards part of the search space. O(n) where enumerating pairs is O(n^2). Usually requires sorted input or some monotone structure to justify the discard.',
    signals: [
      'Sorted array (or you can sort without losing the answer)',
      'Palindrome check / reverse / rewrite in place',
      'Pair / triplet / k-tuple hitting a target',
      'Span / area / capacity between two indices',
      'Two sequences walked in parallel (merge, subsequence check)',
    ],
    pythonTemplate: `# CONVERGING POINTERS - pair summing to target in a SORTED array, O(n)
# Why discarding is safe: if arr[l] + arr[r] < target, then arr[l] is too
# small to pair with ANY remaining element (arr[r] is the largest left), so
# l can be eliminated forever. Symmetric argument for r. Each step kills
# one index - n steps total.
def pair_sum_sorted(arr, target):
    l, r = 0, len(arr) - 1
    while l < r:
        s = arr[l] + arr[r]
        if s == target:
            return l, r
        if s < target:
            l += 1                     # arr[l] can never work again
        else:
            r -= 1                     # arr[r] can never work again
    return None

# SLOW / FAST REWRITE - remove every occurrence of val, in place, O(n)
# slow is the WRITE boundary (everything before it is the kept prefix);
# fast is the READ pointer. Order is preserved, no extra array.
def remove_value(arr, val):
    slow = 0
    for fast in range(len(arr)):
        if arr[fast] != val:           # the "keep" predicate
            arr[slow] = arr[fast]
            slow += 1
    return slow                        # new logical length

# ANCHOR + TWO POINTERS - all unique triplets summing to 0, O(n^2)
# Sort, fix one element (the anchor), then the remaining pair-search is the
# converging pattern above. Dedup rule: skip equal-to-previous on the anchor,
# AND on both inner pointers after recording a hit.
def three_sum_zero(arr):
    arr.sort()
    out = []
    for i in range(len(arr) - 2):
        if i > 0 and arr[i] == arr[i - 1]:
            continue                   # duplicate anchor -> duplicate triplets
        if arr[i] > 0:
            break                      # sorted: three positives can't sum to 0
        l, r = i + 1, len(arr) - 1
        while l < r:
            s = arr[i] + arr[l] + arr[r]
            if s < 0:
                l += 1
            elif s > 0:
                r -= 1
            else:
                out.append([arr[i], arr[l], arr[r]])
                l += 1
                while l < r and arr[l] == arr[l - 1]:
                    l += 1             # skip duplicate left values
                r -= 1
                while l < r and arr[r] == arr[r + 1]:
                    r -= 1             # skip duplicate right values
    return out

# RUNNING-BOUNDARY - max water between two walls, O(n)
# Area is capped by the SHORTER wall. Moving the taller wall inward can
# only lose width with no height gain - so always advance the shorter side.
def max_area(height):
    l, r = 0, len(height) - 1
    best = 0
    while l < r:
        best = max(best, (r - l) * min(height[l], height[r]))
        if height[l] < height[r]:
            l += 1
        else:
            r -= 1
    return best

# PARALLEL WALK ON TWO SEQUENCES - is s a subsequence of t? O(len(t))
# One pointer per sequence; advance t always, advance s only on a match.
def is_subsequence(s, t):
    i = 0
    for c in t:
        if i < len(s) and s[i] == c:
            i += 1
    return i == len(s)`,
    variants: [
      'Opposite ends converging (pair-sum, palindrome, container)',
      'Same-direction slow/fast (in-place removal, dedup, partition)',
      'k-sum family: sort, fix anchors, two-pointer the last pair, dedup every level',
      'Running-boundary: each step capped by the smaller side; advance that side',
      'Parallel walk on two sequences (merge, subsequence, compare)',
    ],
    edgeCases: [
      'Length < 2 - cannot form a pair',
      'All elements equal - dedup loops must still terminate (check l < r inside)',
      'k-sum: duplicates need skipping on the anchor AND both inner pointers',
      'Unsorted input - the converging argument is invalid; sort first',
      'Negative numbers - fine after sorting; early-break conditions must account for them',
    ],
    complexity: { time: 'O(n) for one pass; O(n^2) for 3-sum; sorting adds O(n log n)', space: 'O(1) extra (ignoring sort and output)' },
    mistakes: [
      'Skipping the duplicate-anchor check - duplicate triplets in the output',
      'l <= r vs l < r - decide whether a pointer pair at the same index is meaningful',
      'Moving both pointers when only the provably-dead one should move',
      'Forgetting to sort before converging - the discard argument silently breaks',
      'Slow/fast: writing before checking the keep predicate, clobbering unread data',
    ],
    cheatSheet:
      "Each step must provably discard an index - that's the whole pattern. Converging: move the pointer at the limiting value. Slow/fast: slow = write boundary, fast = read. k-sum: sort, anchor, two-pointer, dedup every level. Bounded-by-the-smaller-side: advance the smaller side.",
  },

  s3: {
    id: 's3',
    pattern: 'Sliding Window',
    readMinutes: 8,
    definition:
      "Maintain a window [l, r] over a sequence: expand r one step at a time, shrink l only when the window breaks the constraint. Each index enters once and leaves once, so the whole scan is O(n) where brute-forcing every subarray is O(n^2). Works when the constraint is monotone: growing a bad window never fixes it.",
    signals: [
      '"Longest / shortest substring or subarray with property X"',
      '"Window of fixed size k" / "max sum of k consecutive"',
      '"Contains all characters of T" / "permutation of T present"',
      '"At most K distinct" / "at least K" / "exactly K"',
      'Contiguous + a constraint that only gets harder as the window grows',
    ],
    pythonTemplate: `# VARIABLE WINDOW, LONGEST - longest substring with at most k distinct chars
# The invariant: after the while-loop, [l, r] is ALWAYS valid. So measuring
# best at the bottom of the loop body is always safe.
def longest_k_distinct(s, k):
    counts = {}                            # char -> count inside the window
    l = 0
    best = 0
    for r, ch in enumerate(s):
        counts[ch] = counts.get(ch, 0) + 1     # 1. admit s[r]
        while len(counts) > k:                 # 2. shrink until valid again
            counts[s[l]] -= 1                  #    (while, not if - one step
            if counts[s[l]] == 0:              #     of shrink may not be enough)
                del counts[s[l]]               #    so len() == distinct count
            l += 1
        best = max(best, r - l + 1)            # 3. window is valid here
    return best

# VARIABLE WINDOW, SHORTEST - shortest subarray with sum >= target (positives)
# Mirror image: measure INSIDE the shrink loop, while the window still
# satisfies the constraint, squeezing it as tight as it will go.
def shortest_sum_at_least(arr, target):
    best = float('inf')
    running = 0
    l = 0
    for r, x in enumerate(arr):
        running += x
        while running >= target:               # still valid -> try to tighten
            best = min(best, r - l + 1)        # measure while valid
            running -= arr[l]
            l += 1
    return best if best != float('inf') else 0

# FIXED WINDOW OF SIZE k - max sum of any k consecutive elements
# One add + one subtract per step. Never recompute the window from scratch.
def max_window_sum(arr, k):
    window = sum(arr[:k])
    best = window
    for r in range(k, len(arr)):
        window += arr[r] - arr[r - k]          # slide: admit r, evict r - k
        best = max(best, window)
    return best

# "EXACTLY K" VIA AT-MOST - count subarrays with exactly k distinct values
# exactly(k) = atMost(k) - atMost(k - 1). The counting trick inside atMost:
# every window ending at r contributes r - l + 1 valid subarrays (one per
# possible left edge), because shrinking a valid window keeps it valid.
def count_exactly_k_distinct(arr, k):
    def at_most(k):
        if k < 0:
            return 0
        counts = {}
        l = 0
        total = 0
        for r, x in enumerate(arr):
            counts[x] = counts.get(x, 0) + 1
            while len(counts) > k:
                counts[arr[l]] -= 1
                if counts[arr[l]] == 0:
                    del counts[arr[l]]
                l += 1
            total += r - l + 1
        return total
    return at_most(k) - at_most(k - 1)

# MONOTONIC DEQUE - max of every window of size k, O(n)
# The deque holds INDICES whose values strictly decrease front -> back.
# A new element evicts everything smaller from the back (they can never be
# a future max while the newer, bigger element is alive). Front = window max.
from collections import deque
def window_maxes(arr, k):
    dq = deque()
    out = []
    for i, x in enumerate(arr):
        while dq and arr[dq[-1]] <= x:
            dq.pop()                       # dominated: smaller AND older
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()                   # front fell out of the window
        if i >= k - 1:
            out.append(arr[dq[0]])
    return out`,
    variants: [
      'Fixed size k (running sum / counts; slide with one add + one evict)',
      'Variable, longest: measure after the shrink loop',
      'Variable, shortest: measure inside the shrink loop',
      'exactly(K) = atMost(K) - atMost(K - 1) for counting problems',
      'need/have counters for "contains all chars of T"',
      'Monotonic deque for O(n) window min / max',
    ],
    edgeCases: [
      'Empty input or k = 0 - return 0 / default before the loop',
      'Window larger than the input - define the behavior, do not crash',
      'All-identical elements - check the shrink loop still terminates',
      'Constraint never satisfiable (shortest-variant) - return the sentinel, not inf',
      'Negative numbers break "sum >= target" shrinking - positives only; otherwise prefix sums + monotonic deque',
    ],
    complexity: { time: 'O(n) - each index enters and leaves the window once', space: 'O(k) window state; O(1) for sums' },
    mistakes: [
      'Using if instead of while to shrink - one step of shrink may not restore validity',
      'Forgetting to evict the leftmost element from the state when shrinking',
      'Measuring best in the wrong place: longest = after the shrink, shortest = inside it',
      'Letting zero-count keys linger in the dict - len(counts) stops meaning "distinct"',
      'Applying "sum >= target" shrinking to arrays with negatives - the monotone assumption fails',
    ],
    cheatSheet:
      "Expand r every step; shrink l in a while-loop only when invalid. Longest: measure after the shrink (window valid). Shortest: measure inside it (window still valid, getting tighter). Count-style: each valid window ending at r adds r - l + 1. 'Exactly K' = atMost(K) - atMost(K-1). Window min/max: monotonic deque, front is the answer.",
  },

  s4: {
    id: 's4',
    pattern: 'Stack',
    readMinutes: 7,
    definition:
      'LIFO structure that always exposes "the most recent unresolved thing." Two families: matching (brackets, nesting - the top is the open waiting for its close) and the MONOTONIC STACK (each pop is the moment an element learns its next-greater/next-smaller neighbor). Both are O(n): every element is pushed and popped at most once.',
    signals: [
      'Matching / validating brackets and nested structure',
      'Next greater / next smaller element ("days until warmer")',
      'Largest rectangle / max span where an element is the extremum',
      'Evaluate expressions (RPN) / undo semantics',
      'Anything that pairs nested opens with closes',
    ],
    pythonTemplate: `# BRACKET MATCHING - the canonical LIFO use, O(n)
# The stack holds opens still waiting for their close. A close must match
# the MOST RECENT open - exactly what LIFO gives you.
def balanced(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for c in s:
        if c in '([{':
            stack.append(c)
        elif not stack or stack.pop() != pairs[c]:
            return False               # close with no open, or wrong open
    return not stack                   # leftover opens are also a failure

# MONOTONIC STACK - next greater element to the right, O(n)
# Stack holds indices whose answer is still unknown; their values sit in
# DECREASING order (anything smaller than the new element gets resolved
# and popped). The pop is the event: "index j just met its next greater."
def next_greater(arr):
    res = [-1] * len(arr)              # -1 = no greater element exists
    stack = []                         # indices, values decreasing bottom -> top
    for i, x in enumerate(arr):
        while stack and arr[stack[-1]] < x:
            res[stack.pop()] = x       # x is the FIRST bigger value to j's right
        stack.append(i)
    return res                         # store INDICES so you can compute distance

# SPAN MATH + SENTINEL - largest rectangle in a histogram, O(n)
# When j pops, you know BOTH of j's boundaries:
#   right boundary = i (the first bar shorter than j, exclusive)
#   left boundary  = new stack top after the pop (exclusive), or -1
#   width          = i - left - 1
# The appended 0 is a SENTINEL: it is shorter than every bar, so it forces
# every remaining index to pop - no special cleanup loop after the scan.
def largest_rectangle(heights):
    stack = []                         # indices, heights increasing bottom -> top
    best = 0
    for i, h in enumerate(heights + [0]):
        while stack and heights[stack[-1]] >= h:
            j = stack.pop()
            left = stack[-1] if stack else -1
            width = i - left - 1       # bars in (left, i) are all >= heights[j]
            best = max(best, heights[j] * width)
        stack.append(i)
    return best

# RPN EVALUATION - operands wait on the stack until an operator consumes them
def eval_rpn(tokens):
    stack = []
    for t in tokens:
        if t in '+-*/':
            b = stack.pop()            # SECOND operand pops first
            a = stack.pop()
            if t == '+': stack.append(a + b)
            elif t == '-': stack.append(a - b)
            elif t == '*': stack.append(a * b)
            else: stack.append(int(a / b))     # truncate toward zero
        else:
            stack.append(int(t))
    return stack[0]`,
    variants: [
      'Bracket / paren matching (dict of close -> open)',
      'Monotonic decreasing stack -> next greater answers',
      'Monotonic increasing stack -> next smaller answers (span / rectangle problems)',
      'Span math: width = right - left - 1 using the post-pop stack top',
      'Sentinel appended to the input to flush the stack uniformly',
      'Expression evaluation (RPN; operand order matters on pop)',
    ],
    edgeCases: [
      'Pop from empty - always guard with "if not stack"',
      'Unmatched opens - the final "stack must be empty" check catches them',
      'Equal adjacent values - decide < vs <= on the pop condition deliberately',
      'Single element / empty input - span formulas must still hold',
      'RPN: subtraction and division are order-sensitive; b pops before a',
    ],
    complexity: { time: 'O(n) - each element pushed and popped at most once', space: 'O(n) for the stack' },
    mistakes: [
      'Storing values when the problem needs distance or width - store indices',
      'Wrong monotone direction - decide what each index is waiting to learn, then pick',
      'Forgetting the final stack-empty check in matching problems',
      'Span width off-by-one - it is right - left - 1 with both boundaries exclusive',
      'Skipping the sentinel and then forgetting the post-loop drain entirely',
    ],
    cheatSheet:
      "Stack = the most recent unresolved thing. Matching: push opens, pop on close, end empty. Monotonic: push indices; pop while the new element beats the top - the pop IS the answer event. Width = i - stack[-1] - 1 after the pop (-1 sentinel when empty). Append a flushing sentinel to skip cleanup code.",
  },

  s5: {
    id: 's5',
    pattern: 'Binary Search',
    readMinutes: 8,
    definition:
      'Halve the search space each step on a sorted or monotone domain - O(log n). Two distinct templates that should never blur together: EXACT FIND (locate a value, return -1 on miss) and LOWER BOUND (find the first index where a monotone predicate flips to True). Lower bound is also the engine for binary-search-on-the-answer.',
    signals: [
      'Sorted array - find a target or insertion point',
      '"Minimum / maximum X such that ..." with a feasibility test that is monotone in X',
      'Rotated sorted array - find target or minimum',
      'O(log n) explicitly demanded on a sorted structure',
      'Capacity / speed / threshold problems where more always = easier',
    ],
    pythonTemplate: `# TEMPLATE 1: EXACT FIND - is target present, and where?
# Invariant: the answer, if it exists, is always inside [l, r].
# Loop runs while the range is non-empty (l <= r); both updates skip m
# because m has been ruled out.
def find(arr, target):
    l, r = 0, len(arr) - 1
    while l <= r:
        m = (l + r) // 2
        if arr[m] == target:
            return m
        if arr[m] < target:
            l = m + 1
        else:
            r = m - 1
    return -1

# TEMPLATE 2: LOWER BOUND - first index where pred flips False -> True
# REQUIRES pred monotone over [lo, hi): False...False True...True.
# Invariant: pred is False for everything left of l; True at r and beyond.
# When they meet, that meeting point is the first True.
def lower_bound(lo, hi, pred):            # hi is EXCLUSIVE
    l, r = lo, hi
    while l < r:
        m = (l + r) // 2
        if pred(m):
            r = m                          # m might be the answer - keep it
        else:
            l = m + 1                      # m is ruled out
    return l                               # == hi means: no index satisfies pred

# BINARY SEARCH ON THE ANSWER - min speed to eat all piles within h hours
# The search space is the ANSWER RANGE, not an array. feasible(speed) is
# monotone: more speed never hurts. That makes lower_bound directly usable.
def min_eating_speed(piles, h):
    def feasible(speed):
        hours = sum((p + speed - 1) // speed for p in piles)   # ceil division
        return hours <= h
    return lower_bound(1, max(piles) + 1, feasible)

# ROTATED SORTED ARRAY - find target, O(log n)
# Key fact: at any midpoint, AT LEAST ONE half is properly sorted.
# Identify the sorted half (compare arr[l] vs arr[m]), then a plain range
# check tells you whether the target lives there - recurse accordingly.
def search_rotated(arr, target):
    l, r = 0, len(arr) - 1
    while l <= r:
        m = (l + r) // 2
        if arr[m] == target:
            return m
        if arr[l] <= arr[m]:                       # left half sorted
            if arr[l] <= target < arr[m]:
                r = m - 1                          # target inside the sorted half
            else:
                l = m + 1                          # must be in the other half
        else:                                      # right half sorted
            if arr[m] < target <= arr[r]:
                l = m + 1
            else:
                r = m - 1
    return -1

# OFF-BY-ONE FORENSICS
# Infinite loop = m never advances. It happens when you write l = m inside
# a while l < r loop: with r == l + 1, m computes to l forever.
# Fix: bias the midpoint up - m = (l + r + 1) // 2 - whenever you assign l = m.`,
    variants: [
      'Exact find (l <= r, both updates skip m, return -1)',
      'Lower bound / upper bound (l < r, r = m keeps the candidate, return l)',
      'Binary search on the answer (monotone feasibility over the answer range)',
      'Rotated array: find the sorted half, range-check, recurse into the right piece',
      'Find peak: compare arr[m] with arr[m + 1], walk uphill',
    ],
    edgeCases: [
      'Empty array - exact find loop never runs; lower bound returns hi',
      'Target absent - exact find must reach -1, lower bound returns the insertion point',
      'Duplicates - exact find returns SOME match; lower bound returns the first',
      'Answer-search bounds - lo must be feasible-possible, hi must be exclusive',
      'Rotation by zero - the rotated template must still work on a plain sorted array',
    ],
    complexity: { time: 'O(log n) per search; O(n log(range)) for answer-search with an O(n) predicate', space: 'O(1)' },
    mistakes: [
      'Mixing the two templates - l <= r with r = m, or l < r with return -1',
      'Infinite loop from l = m without the upward midpoint bias',
      'Answer-search on a predicate that is not actually monotone - verify it first',
      'Rotated arrays: using < where <= matters when comparing arr[l] to arr[m]',
      'Returning m instead of l from lower bound - the loop exit point is l, not the last midpoint',
    ],
    cheatSheet:
      "Two templates, never blended. Exact find: l <= r, skip m on both sides, -1 on miss. Lower bound: l < r, r = m to keep candidates, return l = first True of a monotone predicate. Answer-search = lower bound over the answer range with a feasibility predicate. Rotated: one half is always sorted - find it, range-check it.",
  },

  s6: {
    id: 's6',
    pattern: 'Linked List',
    readMinutes: 9,
    definition:
      'Pointer-rewiring problems. A handful of named techniques cover the whole chapter: dummy node, save-next-before-rewiring, slow/fast, Floyd cycle-entrance, k-offset trailing pointer, merge via dummy tail, and hash-copy. The bugs are pointer bugs - draw the boxes and arrows before coding.',
    signals: [
      'Linked list mentioned at all',
      'Reverse (whole list, sublist, or in groups)',
      'Detect a cycle / find where the cycle starts',
      'Middle of the list / kth from the end',
      'Merge sorted lists',
      'Deep copy with extra pointers (random)',
    ],
    pythonTemplate: `# IN-PLACE REVERSAL - the single most-asked list operation
# The one rule: capture curr.next BEFORE overwriting it, or the rest of
# the list is garbage-collected out from under you.
def reverse(head):
    prev, curr = None, head
    while curr:
        nxt = curr.next                # save the remainder FIRST
        curr.next = prev               # rewire backward
        prev = curr                    # advance both
        curr = nxt
    return prev                        # prev ends on the old tail = new head

# DUMMY NODE - delete nodes with a given value, head included
# A fake node before head makes "delete the head" the same code path as
# "delete in the middle". Operate through prev; return dummy.next.
def delete_value(head, val):
    dummy = ListNode(0, head)
    prev = dummy
    while prev.next:
        if prev.next.val == val:
            prev.next = prev.next.next     # unlink; do NOT advance prev
        else:                              # (the new prev.next is unchecked)
            prev = prev.next
    return dummy.next

# SLOW / FAST - middle node in one pass
# fast moves 2, slow moves 1; when fast exhausts, slow is at the middle
# (the RIGHT-of-center node on even lengths - know which one you return).
def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow

# FLOYD - find the node where a cycle begins, O(1) space
# Phase 1: slow/fast collide somewhere inside the cycle (fast gains one
# step per move, so inside a cycle it must lap slow).
# Phase 2: reset one pointer to head; advance both at speed 1; they meet
# at the entrance. Why: with a = head->entrance, b = entrance->collision,
# the collision equation 2(a + b) = a + b + (whole cycles) simplifies to
# a == (distance from collision back to entrance), mod cycle length.
def cycle_entrance(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            slow = head                # phase 2
            while slow is not fast:
                slow = slow.next
                fast = fast.next
            return slow
    return None                        # fast hit the end: no cycle

# K-OFFSET TRAILING POINTER - remove the kth node from the end, one pass
# lead gets a k-step head start; when lead hits the last node, trail sits
# just BEFORE the target (because trail started at dummy, one behind head).
def remove_kth_from_end(head, k):
    dummy = ListNode(0, head)
    lead = trail = dummy
    for _ in range(k):
        lead = lead.next
    while lead.next:
        lead = lead.next
        trail = trail.next
    trail.next = trail.next.next
    return dummy.next

# MERGE TWO SORTED - dummy + tail cursor
def merge(a, b):
    dummy = ListNode(0)
    tail = dummy
    while a and b:
        if a.val <= b.val:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b                 # splice on whichever list remains
    return dummy.next
# K sorted lists: same idea driven by a min-heap of (val, list_id, node) - see s9.

# HASH-COPY - deep copy a list whose nodes also have a .random pointer
# Pass 1 clones every node into a map; pass 2 wires next/random by looking
# up each ORIGINAL neighbor's clone. {None: None} absorbs null pointers.
def copy_random_list(head):
    clone = {None: None}
    node = head
    while node:
        clone[node] = ListNode(node.val)
        node = node.next
    node = head
    while node:
        clone[node].next = clone[node.next]
        clone[node].random = clone[node.random]
        node = node.next
    return clone[head]`,
    variants: [
      'Dummy node whenever the head itself might change',
      'prev/curr/nxt re-threading (reversal, sublist reversal)',
      'Slow/fast for middle; Floyd two-phase for cycle entrance',
      'k-offset lead/trail for "kth from the end" without knowing the length',
      'Merge via dummy + tail; k-way via heap of (val, list_id, node)',
      'Hash original -> clone for deep copies with arbitrary extra pointers',
    ],
    edgeCases: [
      'Empty list and single node - every technique above must survive both',
      'Deleting or replacing the head - that is the dummy-node signal',
      'Even-length middle - decide left-of-center vs right-of-center and state it',
      'k equal to the list length - the k-offset removal deletes the head (dummy saves you)',
      'After unlinking a node, do not advance prev - the new prev.next is unchecked',
    ],
    complexity: { time: 'O(n) for everything here; O(N log k) for k-way merge', space: 'O(1) for pointer surgery; O(n) for hash-copy' },
    mistakes: [
      'Overwriting curr.next before saving it - the classic, loses the rest of the list',
      'Returning head after reversal instead of prev',
      'Slow/fast guard: must check fast AND fast.next, or .next of None blows up',
      'Forgetting the dummy when the head can change, then special-casing badly',
      'Floyd phase 2: advancing at different speeds - both move 1 after the reset',
    ],
    cheatSheet:
      'Draw it first. Save next before rewiring. Dummy node whenever the head might change; return dummy.next. slow/fast: middle and cycles; Floyd phase 2 = reset to head, both speed 1, meet at entrance. kth from end = k-step lead pointer. Merge = dummy + tail + splice the survivor. Random pointers = two-pass hash of original -> clone.',
  },

  s7: {
    id: 's7',
    pattern: 'Trees',
    readMinutes: 10,
    definition:
      "Recursive structure, recursive solutions: trust the function to answer for each child, then combine at the parent. DFS recursion handles subtree aggregation; BFS with a queue handles level-by-level work; BSTs add the ordering invariant (inorder = sorted, bounds narrow as you descend).",
    signals: [
      'Tree / binary tree / BST anywhere in the prompt',
      'Height / depth / diameter / balanced',
      'Level order / right-side view / zigzag - anything "per level"',
      'Path sums, best path through the tree',
      'Lowest common ancestor',
      'Validate BST / kth smallest / inorder properties',
      'Serialize / reconstruct from traversals',
    ],
    pythonTemplate: `# THE DFS SHAPE - e.g. max depth. Base case, recurse both sides, combine.
# Every subtree-aggregation problem is this shape with a different combine.
def max_depth(node):
    if not node:
        return 0                       # the base case defines the recursion
    return 1 + max(max_depth(node.left), max_depth(node.right))

# BFS LEVEL ORDER - len(q) at the top of each round freezes the level
# boundary, so you can consume exactly one level per outer iteration.
from collections import deque
def level_order(root):
    if not root:
        return []
    levels = []
    q = deque([root])
    while q:
        size = len(q)                  # nodes belonging to THIS level
        level = []
        for _ in range(size):
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        levels.append(level)
    return levels

# THE TWO-VALUES PATTERN - diameter (longest path between any two nodes)
# The subtlety: the answer PASSES THROUGH a node (left arm + right arm),
# but a node can only REPORT one arm upward to its parent. So: return the
# extend-up value; accumulate the through value as a side effect.
def diameter(root):
    best = 0
    def height(node):
        nonlocal best
        if not node:
            return 0
        L = height(node.left)
        R = height(node.right)
        best = max(best, L + R)        # path THROUGH node: both arms
        return 1 + max(L, R)           # what the parent can use: one arm
    height(root)
    return best
# Same skeleton solves max path sum - clip negative arms: max(arm, 0).

# BST VALIDATION - carry (lo, hi) bounds down the tree
# Comparing only parent vs child is NOT enough: a grandchild can violate
# a grandparent. Every descent narrows the legal interval.
def is_bst(node, lo=float('-inf'), hi=float('inf')):
    if not node:
        return True
    if not (lo < node.val < hi):
        return False
    return (is_bst(node.left, lo, node.val) and
            is_bst(node.right, node.val, hi))

# LOWEST COMMON ANCESTOR
# Bubble each target up. The first node where they arrive from BOTH sides
# is the split point - the LCA. (If a node IS a target, it answers for itself.)
def lca(node, p, q):
    if not node or node is p or node is q:
        return node
    L = lca(node.left, p, q)
    R = lca(node.right, p, q)
    if L and R:
        return node                    # targets split here
    return L or R                      # both in one subtree - pass it up

# RECONSTRUCT FROM PREORDER + INORDER
# preorder[0] is the root; its position in inorder splits left from right.
# A value -> inorder-index map makes each split O(1); consume preorder
# left to right with a moving cursor instead of slicing arrays.
def build_tree(preorder, inorder):
    at = {v: i for i, v in enumerate(inorder)}
    pre_i = 0
    def rec(lo, hi):                   # inorder slice this subtree owns
        nonlocal pre_i
        if lo > hi:
            return None
        root = TreeNode(preorder[pre_i])
        pre_i += 1
        m = at[root.val]
        root.left = rec(lo, m - 1)     # left first - matches preorder's order
        root.right = rec(m + 1, hi)
        return root
    return rec(0, len(inorder) - 1)

# SERIALIZE / DESERIALIZE - preorder with explicit null markers
# The '#' sentinels are what make the encoding unambiguous, so the decoder
# needs no lengths and no inorder - just consume tokens in order.
def serialize(node, out):
    if not node:
        out.append('#')
        return
    out.append(str(node.val))
    serialize(node.left, out)
    serialize(node.right, out)

def deserialize(tokens):
    it = iter(tokens)
    def rec():
        t = next(it)
        if t == '#':
            return None
        node = TreeNode(int(t))
        node.left = rec()
        node.right = rec()
        return node
    return rec()`,
    variants: [
      'DFS aggregation: base case + recurse + combine (depth, count, balance)',
      'BFS per level via the len(q) snapshot (views, zigzag, level averages)',
      'Two-values: return the extend-up arm, accumulate the through-answer (diameter, max path sum)',
      'BST: bounds-carrying recursion, or inorder walk + ascending check',
      'LCA: return self at the split point, propagate the non-None side',
      'Reconstruction from preorder + inorder (hashmap split, moving cursor)',
      'Serialization: preorder with null sentinels, symmetric decoder',
    ],
    edgeCases: [
      'Empty tree - the base case IS the answer; make it return the right thing',
      'Single node - diameter 0, depth 1; check your conventions',
      'Degenerate chain - recursion depth hits n; mention iterative rewrite if asked',
      'Equal values in a BST - strict bounds reject duplicates; know the problem rule',
      'Negative node values - max-path answers must clip arms at 0, not init best to 0',
    ],
    complexity: { time: 'O(n) - each node visited once', space: 'O(h) stack: log n balanced, n degenerate; O(width) for BFS' },
    mistakes: [
      'Missing the not-node base case - everything else collapses',
      'Diameter: returning L + R up to the parent instead of 1 + max(L, R)',
      'BST validation against the parent only - bounds must come from all ancestors',
      'LCA: returning a target only after recursing below it - return it immediately',
      'Reconstruction with array slices - O(n^2); use index ranges + a position map',
    ],
    cheatSheet:
      "Trust the recursion: base case, ask both children, combine. Per-level work = BFS + len(q) snapshot. Through-a-node answers = two-values: return one arm, side-effect the through value. BST = carry (lo, hi) bounds. LCA = split point where both sides return non-None. Serialize = preorder + null sentinels.",
  },

  s8: {
    id: 's8',
    pattern: 'Tries',
    readMinutes: 6,
    definition:
      'Prefix tree: one node per character-step, children in a dict, a terminal flag marking word-ends. Insert and lookup are O(L) in the word length, independent of dictionary size, and shared prefixes are stored once. The structure to reach for when the query is about prefixes or many patterns at once.',
    signals: [
      'Autocomplete / dictionary / "starts with"',
      'Many words to find inside one text or grid simultaneously',
      'Add words then search with wildcards',
      'Word break / segmentation against a dictionary',
    ],
    pythonTemplate: `# THE STRUCTURE - children dict + terminal flag. The terminal flag is what
# distinguishes "app was inserted" from "app is merely a prefix of apple".
class TrieNode:
    def __init__(self):
        self.children = {}             # char -> TrieNode
        self.terminal = False          # a word ends exactly here

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):            # O(len(word))
        node = self.root
        for c in word:
            if c not in node.children:
                node.children[c] = TrieNode()
            node = node.children[c]
        node.terminal = True

    def _walk(self, s):                # shared engine for search/starts_with
        node = self.root
        for c in s:
            if c not in node.children:
                return None
            node = node.children[c]
        return node

    def search(self, word):
        node = self._walk(word)
        return node is not None and node.terminal

    def starts_with(self, prefix):
        return self._walk(prefix) is not None

# WILDCARD SEARCH - '.' matches any one char
# A wildcard forks the walk: try every child branch; any success suffices.
# Worst case exponential in dots, fine in practice for interview inputs.
def search_wild(node, word, i=0):
    if i == len(word):
        return node.terminal
    c = word[i]
    if c == '.':
        return any(search_wild(child, word, i + 1)
                   for child in node.children.values())
    return c in node.children and search_wild(node.children[c], word, i + 1)

# TRIE-PRUNED GRID DFS - find every dictionary word in a character grid
# Build ONE trie of all targets, then DFS the grid carrying a trie cursor.
# The trie kills dead branches instantly - this is why it beats searching
# for each word independently.
def find_words(board, words):
    trie = Trie()
    for w in words:
        trie.insert(w)
    R, C = len(board), len(board[0])
    found = []

    def dfs(r, c, node, path):
        ch = board[r][c]
        nxt = node.children.get(ch)
        if not nxt:
            return                     # no dictionary word continues this way
        path += ch
        if nxt.terminal:
            found.append(path)
            nxt.terminal = False       # report each word once
        board[r][c] = '#'              # mark visited for THIS path only
        for dr, dc in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and board[nr][nc] != '#':
                dfs(nr, nc, nxt, path)
        board[r][c] = ch               # backtrack: restore the cell

    for r in range(R):
        for c in range(C):
            dfs(r, c, trie.root, '')
    return found`,
    variants: [
      'Standard trie: insert / search / starts_with on one _walk engine',
      'Wildcard search: fork into all children at a dot',
      'Multi-pattern search: one trie of targets pruning a grid/text DFS',
      'Autocomplete: walk to the prefix node, DFS below it collecting terminals',
    ],
    edgeCases: [
      'Word that is a prefix of another - only the terminal flag tells them apart',
      'Empty string insert - root.terminal; decide if that is meaningful',
      'Duplicate finds in grid search - clear the terminal flag after recording',
      'Character set beyond a-z - the dict (vs a 26-array) handles it for free',
    ],
    complexity: { time: 'O(L) per insert/search; grid DFS O(cells * 4^maxlen) worst case, trie-pruned in practice', space: 'O(total characters stored)' },
    mistakes: [
      'Returning True from search when the walk succeeds but terminal is False',
      'Grid DFS: forgetting to restore the cell after recursion - corrupts sibling paths',
      'Grid DFS: not clearing terminal after a find - the same word reported repeatedly',
      'Rebuilding a trie per query instead of once up front',
      'Wildcard: testing terminal mid-word instead of only at full length',
    ],
    cheatSheet:
      'Node = children dict + terminal flag; insert builds, search walks and checks terminal, starts_with just walks. Wildcard = fork into every child. Many patterns in one text/grid = build one trie, DFS with a cursor, prune on missing children, clear terminal on report, restore cells on backtrack.',
  },
  s9: {
    id: 's9',
    pattern: 'Heap / Priority Queue',
    readMinutes: 8,
    definition:
      'Binary heap = "always hand me the smallest (or largest) thing so far" in O(log n) per insert/remove, O(1) peek. Python heapq is a min-heap over a plain list. The tool for top-K selection, merging sorted streams, running medians, and priority-driven graph algorithms.',
    signals: [
      'Top K / K closest / K most frequent',
      'Merge K sorted lists or streams',
      'Median of a stream / balance two halves',
      'Repeatedly take the best/next item, possibly pushing new work (scheduling)',
      'Dijkstra / Prim shape: explore cheapest-first',
    ],
    pythonTemplate: `import heapq

# THE API - heapq is a MIN-heap over a plain list
h = []
heapq.heappush(h, 5)
smallest = h[0]                        # peek without removing
smallest = heapq.heappop(h)
heapq.heapify(arr)                     # existing list -> heap, O(n) (not n log n)

# MAX-HEAP: negate on the way in, negate on the way out
heapq.heappush(h, -x)
biggest = -heapq.heappop(h)

# TUPLE PRIORITIES - heapq compares tuples element by element.
# The middle tiebreaker matters when payloads are not comparable
# (two equal priorities would force Python to compare the payloads and
# crash on things like ListNode).
heapq.heappush(h, (priority, tiebreak, payload))

# TOP-K - keep the k LARGEST using a MIN-heap of size k, O(n log k)
# The counterintuitive part: a min-heap for the largest items. The heap's
# root is the WEAKEST member of the current elite - exactly the one a new
# candidate must beat. Anything that survives is top-k.
def k_largest(arr, k):
    h = []
    for x in arr:
        heapq.heappush(h, x)
        if len(h) > k:
            heapq.heappop(h)           # evict the weakest of the k + 1
    return h                           # the k largest, unordered

# K-WAY MERGE - merge k sorted lists, O(N log k)
# The heap holds ONE candidate per source: the smallest not-yet-consumed
# element of each. Pop the global min, then refill from that same source.
def merge_k(lists):
    h = []
    for src, lst in enumerate(lists):
        if lst:
            h.append((lst[0], src, 0))     # (value, which list, index in it)
    heapq.heapify(h)
    out = []
    while h:
        val, src, i = heapq.heappop(h)
        out.append(val)
        if i + 1 < len(lists[src]):
            heapq.heappush(h, (lists[src][i + 1], src, i + 1))
    return out

# TWO-HEAP RUNNING MEDIAN - O(log n) insert, O(1) median
# lo = max-heap of the smaller half (negated), hi = min-heap of the larger.
# The push-then-transfer dance guarantees every element lands on the
# correct side even if it was pushed to the wrong heap initially.
class RunningMedian:
    def __init__(self):
        self.lo = []                   # negated: top is the lower half's MAX
        self.hi = []                   # top is the upper half's MIN

    def add(self, x):
        heapq.heappush(self.lo, -x)                    # 1. push low
        heapq.heappush(self.hi, -heapq.heappop(self.lo))   # 2. send low's max up
        if len(self.hi) > len(self.lo):                # 3. keep lo the bigger half
            heapq.heappush(self.lo, -heapq.heappop(self.hi))

    def median(self):
        if len(self.lo) > len(self.hi):
            return -self.lo[0]                         # odd count: lo's max
        return (-self.lo[0] + self.hi[0]) / 2          # even: average the tops

# DIJKSTRA SHAPE - push (priority, node), skip stale entries on pop.
# Full walkthrough in s12.`,
    variants: [
      'Min-heap native; max-heap by negation',
      'Top K: size-k min-heap for the k largest (size-k max-heap for the k smallest)',
      'K-way merge: one candidate per source, refill from the popped source',
      'Two-heap median: max-heap below, min-heap above, sizes within 1',
      'Lazy deletion: leave stale entries in, skip them on pop (Dijkstra, schedulers)',
    ],
    edgeCases: [
      'Pop or peek on an empty heap - IndexError; guard with "if h"',
      'Equal priorities with non-comparable payloads - insert a tiebreak counter',
      'k >= len(arr) in top-K - the answer is the whole input',
      'Median with one element - the odd branch must handle size (1, 0)',
      'Integer vs float median - the even case divides; mind the required type',
    ],
    complexity: { time: 'push/pop O(log n); heapify O(n); top-K O(n log k); k-way merge O(N log k)', space: 'O(n), or O(k) for size-capped heaps' },
    mistakes: [
      'Forgetting heapq is min-only and negating inconsistently (in but not out)',
      'Top-K with a heap of all n elements - that is a sort, not the O(n log k) trick',
      'K-way merge without a tiebreaker - crashes comparing payloads on equal values',
      'Median: rebalancing by raw comparison instead of the push-then-transfer dance',
      'Mutating priorities in place - heapq has no decrease-key; push a new entry and skip stale ones',
    ],
    cheatSheet:
      'heapq = min-heap; negate for max. Peek = h[0]. Top-K largest = min-heap capped at k - the root is the weakest member, the one to beat. Merge k sorted = heap of (val, src, idx), refill from the source you popped. Median = two heaps balanced to within 1. No decrease-key: push duplicates, skip stale on pop.',
  },

  s10: {
    id: 's10',
    pattern: 'Backtracking',
    readMinutes: 9,
    definition:
      'DFS over a decision tree with explicit undo: extend a partial solution one choice at a time, recurse, then revert the choice so the next sibling starts clean. The pattern for "enumerate ALL valid arrangements" - subsets, permutations, combinations, board search, constraint satisfaction.',
    signals: [
      'Subsets / combinations / permutations - "all of them"',
      '"All ways to ..." / "generate all valid ..."',
      'N-Queens / Sudoku / placement under constraints',
      'Path search in a grid where a cell may be used once per path',
      'Partition a string/array into valid pieces',
    ],
    pythonTemplate: `# THE SKELETON - every backtracking problem is this loop
# def backtrack(state):
#     if complete(state):  record a COPY of state;  return
#     for choice in available choices:
#         if not valid(choice):  continue          # prune early
#         apply(choice)
#         backtrack(state)
#         undo(choice)                             # restore for the next sibling

# SUBSETS - include-or-skip via a start index, O(2^n)
# start only moves forward, so each element is considered once per path
# and no permuted duplicates appear. EVERY node records (not just leaves):
# each partial path is itself a subset.
def subsets(arr):
    out, path = [], []
    def rec(start):
        out.append(path[:])            # COPY - path keeps mutating after this
        for i in range(start, len(arr)):
            path.append(arr[i])        # choose arr[i]
            rec(i + 1)                 # everything after i remains available
            path.pop()                 # unchoose - the undo step
    rec(0)
    return out

# PERMUTATIONS - order matters, so track what's used, O(n * n!)
def permutations(arr):
    out, path = [], []
    used = [False] * len(arr)
    def rec():
        if len(path) == len(arr):
            out.append(path[:])
            return
        for i in range(len(arr)):
            if used[i]:
                continue
            used[i] = True             # apply
            path.append(arr[i])
            rec()
            path.pop()                 # undo BOTH pieces of state
            used[i] = False
    rec()
    return out

# COMBINATIONS WITH REUSE - all ways to sum to target, elements reusable
# The reuse decision lives in ONE character: recurse with i (reuse allowed)
# vs i + 1 (each element used at most once).
def combos_summing_to(arr, target):
    out, path = [], []
    def rec(start, remaining):
        if remaining == 0:
            out.append(path[:])
            return
        for i in range(start, len(arr)):
            if arr[i] > remaining:
                continue               # prune: overshoots
            path.append(arr[i])
            rec(i, remaining - arr[i])     # i: this element may repeat
            path.pop()
    rec(0, target)
    return out

# DEDUP WITH DUPLICATE INPUTS - sort, then skip equal SIBLINGS
# i > start (not i > 0): the first use of a value at each level is legal;
# only its repeats AT THE SAME LEVEL would produce identical output.
#   arr.sort()
#   for i in range(start, len(arr)):
#       if i > start and arr[i] == arr[i - 1]:
#           continue

# GRID PATH SEARCH - does word exist as a path of adjacent cells?
# The board itself is the visited set: stamp the cell, recurse, restore.
def word_exists(board, word):
    R, C = len(board), len(board[0])
    def rec(r, c, i):
        if i == len(word):
            return True
        if not (0 <= r < R and 0 <= c < C) or board[r][c] != word[i]:
            return False
        board[r][c] = '#'              # claim the cell for this path
        found = (rec(r + 1, c, i + 1) or rec(r - 1, c, i + 1) or
                 rec(r, c + 1, i + 1) or rec(r, c - 1, i + 1))
        board[r][c] = word[i]          # restore - other paths may need it
        return found
    return any(rec(r, c, 0) for r in range(R) for c in range(C))

# CONSTRAINT SATISFACTION - N-Queens conflict sets
# One set per attack direction makes validity O(1): a queen at (r, c)
# occupies column c, diagonal r - c, anti-diagonal r + c.
def n_queens_count(n):
    cols, diag, anti = set(), set(), set()
    def place(r):
        if r == n:
            return 1                   # all rows filled - one valid board
        total = 0
        for c in range(n):
            if c in cols or (r - c) in diag or (r + c) in anti:
                continue
            cols.add(c); diag.add(r - c); anti.add(r + c)
            total += place(r + 1)
            cols.discard(c); diag.discard(r - c); anti.discard(r + c)
        return total
    return place(0)`,
    variants: [
      'Subsets: start index, record every node',
      'Permutations: used[] tracking (or swap-in-place), record at full length',
      'Combinations: start index, record at size k or target hit',
      'Reuse vs no-reuse: recurse with i vs i + 1',
      'Dedup duplicates: sort + skip equal siblings (i > start guard)',
      'Grid DFS: stamp / recurse / restore on the board itself',
      'CSP: per-constraint sets for O(1) validity (cols, diagonals)',
    ],
    edgeCases: [
      'Empty input - subsets returns [[]]; most others return []',
      'Duplicates in input - without sort + sibling-skip the output has repeats',
      'Target unreachable - the recursion just never records; no special case needed',
      'Word longer than the board - the length check prunes it naturally',
      'Recursion depth = answer length - fine for n <= 20-ish, know the bound',
    ],
    complexity: { time: 'O(2^n) subsets, O(n * n!) permutations, O(branch^depth) general', space: 'O(depth) for the path + O(total output)' },
    mistakes: [
      'Recording path instead of path[:] - every saved answer mutates into the same list',
      'Undoing only half the state (popping path but not clearing used[i])',
      'Dedup guard written as i > 0 - kills legitimate first uses at deeper levels',
      'Reuse problems: recursing with i + 1 and silently allowing each element once',
      'Grid search: forgetting to restore the cell, corrupting all sibling paths',
    ],
    cheatSheet:
      'choose -> recurse -> unchoose, and record a COPY. Subsets: start index, record everywhere. Permutations: used[]. Reuse = recurse with i, no reuse = i + 1. Duplicate inputs: sort + skip arr[i] == arr[i-1] when i > start. Grids: stamp the cell, restore on the way out. Queens: cols / r-c / r+c sets.',
  },

  s11: {
    id: 's11',
    pattern: 'Graphs',
    readMinutes: 10,
    definition:
      'Nodes and edges, almost always stored as an adjacency list (defaultdict(list)). Grids are graphs too - neighbors via direction offsets. Three workhorses: BFS (shortest path in unweighted graphs, level spread), DFS (components, flood fill, cycle detection), and topological sort (dependency order on DAGs).',
    signals: [
      'Grid regions: islands, flood fill, spreading processes',
      'Prerequisites / dependency order / "can you finish"',
      'Shortest path where every step costs the same',
      'Connected components / "are these linked"',
      'Cycle detection, bipartite checks, graph cloning',
    ],
    pythonTemplate: `from collections import defaultdict, deque

# ADJACENCY LIST - the default representation
graph = defaultdict(list)
for u, v in edges:
    graph[u].append(v)
    graph[v].append(u)                 # undirected: BOTH directions

# BFS - shortest path in an UNWEIGHTED graph
# Why BFS is shortest-path here: the queue processes nodes in distance
# order, so the first arrival at any node is via a fewest-edges route.
# Mark visited at ENQUEUE time - marking at pop lets a node be queued twice.
def shortest_dist(graph, start, goal):
    seen = {start}
    q = deque([(start, 0)])
    while q:
        node, dist = q.popleft()
        if node == goal:
            return dist
        for nb in graph[node]:
            if nb not in seen:
                seen.add(nb)           # claim it NOW, not when popped
                q.append((nb, dist + 1))
    return -1                          # unreachable

# DFS COMPONENTS - how many connected groups?
# Every DFS from an unseen node consumes exactly one whole component.
def count_components(n, graph):
    seen = set()
    def dfs(node):
        for nb in graph[node]:
            if nb not in seen:
                seen.add(nb)
                dfs(nb)
    count = 0
    for node in range(n):
        if node not in seen:
            seen.add(node)
            dfs(node)
            count += 1
    return count

# GRID FLOOD FILL - count islands of '1' in a grid of '1'/'0'
# The grid is its own visited set: sink cells as you claim them.
def count_islands(grid):
    R, C = len(grid), len(grid[0])
    def sink(r, c):
        if not (0 <= r < R and 0 <= c < C) or grid[r][c] != '1':
            return
        grid[r][c] = '0'               # claim before recursing - no revisits
        sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1)
    count = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == '1':
                sink(r, c)             # one sink = one whole island
                count += 1
    return count

# MULTI-SOURCE BFS - distance from EVERY node to its nearest source
# Seed the queue with ALL sources at distance 0 before the loop; the
# frontier then expands from all of them in lockstep. One BFS total,
# not one per source.
def dist_to_nearest_source(graph, sources):
    dist = {s: 0 for s in sources}
    q = deque(sources)
    while q:
        u = q.popleft()
        for v in graph[u]:
            if v not in dist:
                dist[v] = dist[u] + 1
                q.append(v)
    return dist

# TOPOLOGICAL SORT - Kahn's algorithm (BFS by in-degree)
# Repeatedly emit a node with no remaining prerequisites. If you cannot
# emit all n, the leftovers form a cycle - that IS the cycle test.
def topo_order(n, edges):              # edge (u, v) means u must precede v
    graph = defaultdict(list)
    indeg = [0] * n
    for u, v in edges:
        graph[u].append(v)
        indeg[v] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in graph[u]:
            indeg[v] -= 1              # u is done; v loses one prerequisite
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == n else None      # None = cycle

# DIRECTED CYCLE DETECTION - three colors
# 0 = untouched, 1 = on the current recursion path, 2 = fully explored.
# Reaching a 1-node means the path loops back into itself: a cycle.
# (Reaching a 2-node is fine - that branch was already proven safe.)
def has_cycle(n, graph):
    color = [0] * n
    def dfs(u):
        color[u] = 1
        for v in graph[u]:
            if color[v] == 1:
                return True            # back edge into our own path
            if color[v] == 0 and dfs(v):
                return True
        color[u] = 2                   # safe: nothing below loops back
        return False
    return any(color[u] == 0 and dfs(u) for u in range(n))`,
    variants: [
      'BFS for unweighted shortest path; mark visited at enqueue',
      'DFS for components / flood fill; the grid can be its own visited set',
      "Multi-source BFS: seed all sources at distance 0, one pass total",
      "Topological sort: Kahn's in-degree BFS (cycle = could not emit everyone)",
      'Directed cycles: 3-color DFS; undirected: DSU or DFS ignoring the parent edge',
      'Clone graph: DFS + hash of original -> copy (same trick as list deep-copy)',
    ],
    edgeCases: [
      'Disconnected graph - loop over all nodes, not just node 0',
      'Nodes with no edges - defaultdict hides them; iterate over n, not over graph',
      'Directed vs undirected - adding one direction when the problem means both',
      'Grid boundaries - centralize the bounds check, do not scatter it',
      'Self-loops - instant cycle in directed graphs; check the problem statement',
    ],
    complexity: { time: 'O(V + E) for all of the above', space: 'O(V) visited + queue/stack; recursion depth can hit V' },
    mistakes: [
      'Marking visited at pop time in BFS - nodes enter the queue multiple times',
      'Forgetting both directions for undirected edges - silent wrong answers',
      'Using DFS for shortest path - finds A path, not the shortest',
      'Kahn: skipping the len(order) == n check and missing the cycle case',
      'Cycle detection with a plain visited set on a DIRECTED graph - cross edges look like cycles; you need the on-path color',
    ],
    cheatSheet:
      "defaultdict(list) adjacency; undirected = both directions. BFS = shortest unweighted, visited at enqueue. DFS = components / flood fill; sink grid cells in place. Many sources spreading = seed them all at once. Dependencies = Kahn's; emitted < n means cycle. Directed cycle = 3-color DFS (on-path color is the key).",
  },

  s12: {
    id: 's12',
    pattern: 'Advanced Graphs',
    readMinutes: 9,
    definition:
      "Weighted-graph algorithms: Dijkstra (shortest path, non-negative weights), Bellman-Ford (handles negatives), Prim and Kruskal (minimum spanning tree), union-find (incremental connectivity), and parametric search (binary search a threshold, test reachability). Each is a known shape - recognition is most of the battle.",
    signals: [
      'Weighted edges + "shortest / cheapest path" -> Dijkstra',
      'Negative weights or "at most k steps" -> Bellman-Ford',
      'Connect everything at minimum total cost -> MST (Prim / Kruskal)',
      'Edges arriving one at a time, "when do these become connected" -> union-find',
      '"Minimum threshold so that a path exists" -> binary search + BFS',
    ],
    pythonTemplate: `import heapq
from collections import defaultdict

# DIJKSTRA - single-source shortest paths, non-negative weights
# Greedy invariant: when a node pops with distance d, no cheaper route to
# it can ever appear (all other frontier entries already cost >= d, and
# edges only add non-negative weight - this is exactly why negatives break it).
# heapq has no decrease-key, so we push duplicates and drop stale pops.
def dijkstra(graph, start):            # graph[u] = [(v, w), ...]
    dist = {start: 0}
    heap = [(0, start)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist.get(u, float('inf')):
            continue                   # stale entry - a better route already won
        for v, w in graph[u]:
            nd = d + w
            if nd < dist.get(v, float('inf')):
                dist[v] = nd
                heapq.heappush(heap, (nd, v))
    return dist                        # unreached nodes simply absent

# BELLMAN-FORD - negative weights allowed, O(V * E)
# Relax every edge V-1 times (a shortest path uses at most V-1 edges).
# A V-th round that still improves something = negative cycle.
def bellman_ford(n, edges, start):     # edges = [(u, v, w), ...]
    dist = [float('inf')] * n
    dist[start] = 0
    for _ in range(n - 1):
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    return dist

# UNION-FIND (DSU) - near-O(1) incremental connectivity
# A standard data structure; memorize it like you memorize a heap.
# union returns whether a merge actually happened - that boolean is the
# whole algorithm in Kruskal and in "first redundant edge" problems.
class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.rank = [0] * n

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]   # path halving
            x = self.parent[x]
        return x

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False               # already connected - a redundant edge
        if self.rank[ra] < self.rank[rb]:
            ra, rb = rb, ra            # attach the shorter tree under the taller
        self.parent[rb] = ra
        if self.rank[ra] == self.rank[rb]:
            self.rank[ra] += 1
        return True

# KRUSKAL MST - sort edges, take every edge that connects two components
def kruskal_cost(n, edges):            # edges = [(w, u, v), ...]
    dsu = DSU(n)
    total = taken = 0
    for w, u, v in sorted(edges):      # cheapest edges first
        if dsu.union(u, v):            # False = would close a cycle - skip
            total += w
            taken += 1
            if taken == n - 1:         # a spanning tree has exactly n-1 edges
                return total
    return None                        # graph was disconnected

# PRIM MST - Dijkstra's twin; priority = single edge weight, not path total
def prim_cost(graph, start, n):        # graph[u] = [(v, w), ...]
    seen = set()
    heap = [(0, start)]
    total = 0
    while heap and len(seen) < n:
        w, u = heapq.heappop(heap)
        if u in seen:
            continue                   # already attached via a cheaper edge
        seen.add(u)
        total += w
        for v, wv in graph[u]:
            if v not in seen:
                heapq.heappush(heap, (wv, v))
    return total if len(seen) == n else None

# PARAMETRIC SEARCH - smallest threshold T such that a path exists using
# only edges/cells with weight <= T. feasible(T) is monotone (bigger T =
# more edges = easier), so binary-search T with a BFS/DFS feasibility test.
# Plug feasible into the s5 lower_bound template. Cost: O(E log(range)).`,
    variants: [
      'Dijkstra: (dist, node) heap, stale-pop skip, non-negative only',
      'Bellman-Ford: V-1 relaxation rounds; k-stops variants cap the rounds',
      'Prim: grow one tree, priority = edge weight; Kruskal: sort + DSU',
      'DSU: path compression + union by rank; union() returning False finds redundant edges',
      'Parametric search: binary-search the threshold, BFS the feasibility',
    ],
    edgeCases: [
      'Unreachable nodes - absent from dist; MST impossible (return None) if disconnected',
      'Negative edges - Dijkstra silently wrong; switch to Bellman-Ford',
      'Parallel edges / self-loops - DSU handles both naturally (self-loop = instant False)',
      'Dense graphs - Dijkstra still fine; consider adjacency matrix only if V is tiny',
      'Edge list vs adjacency input - Kruskal and Bellman-Ford want the raw edge list',
    ],
    complexity: { time: 'Dijkstra O((V+E) log V); Bellman-Ford O(V*E); Kruskal O(E log E); Prim O(E log V)', space: 'O(V + E)' },
    mistakes: [
      'Skipping the stale-pop check in Dijkstra - quadratic blowup or wrong answers',
      'Running Dijkstra over negative weights - the greedy invariant is simply false',
      'Treating Prim and Dijkstra as identical - path total vs single edge weight in the heap',
      'DSU without compression or rank - degenerates to O(n) chains',
      'Forgetting the n-1 edge count / disconnected check on MST problems',
    ],
    cheatSheet:
      'Weighted shortest path = Dijkstra: heap of (dist, node), skip stale pops; negatives = Bellman-Ford (V-1 rounds). MST = Kruskal (sort + DSU) or Prim (heap on edge weight). DSU: compress paths, union by rank, and use the union-happened boolean. "Min threshold to connect" = binary search + BFS.',
  },

  s13: {
    id: 's13',
    pattern: '1-D Dynamic Programming',
    readMinutes: 10,
    definition:
      'Define dp[i] in words, express dp[i] using earlier entries, seed the base case, iterate so dependencies are ready. Most 1-D problems are one of five shapes: Fibonacci-style, take-or-skip, unbounded knapsack, LIS, or partition/word-split. Recognize the shape and the recurrence writes itself.',
    signals: [
      'Max / min / count-of-ways over a sequence, one decision per position',
      '"How many ways to reach / make / decode ..."',
      '"Longest increasing / chained subsequence"',
      'Take this element or skip it, with constraints between neighbors',
      '"Can this string be split into valid pieces"',
    ],
    pythonTemplate: `# THE RECIPE
# 1. dp[i] in WORDS  2. recurrence  3. base case  4. fill order  5. shrink space.
# When the recurrence resists a clean loop, write it top-down recursive and
# memoize with functools cache - same complexity, easier to get right.

# FIBONACCI SHAPE - ways to climb n stairs taking 1 or 2 steps
# dp[i] = dp[i-1] + dp[i-2]. Only two values are ever live - roll them.
def climb_ways(n):
    prev2, prev1 = 1, 1                # ways(0) = 1 (empty climb), ways(1) = 1
    for _ in range(2, n + 1):
        prev2, prev1 = prev1, prev1 + prev2
    return prev1

# TAKE-OR-SKIP - max sum of non-adjacent elements (house robber shape)
# Two rolling states: best if the previous element was skipped vs taken.
# Taking x forces the previous to be a skip - that is the whole constraint.
def rob(arr):
    skip = take = 0                    # best totals ending in skip / take
    for x in arr:
        skip, take = max(skip, take), skip + x
    return max(skip, take)

# UNBOUNDED KNAPSACK - fewest coins to make an amount (reuse allowed)
# dp[a] = fewest coins for amount a. The inf sentinel marks "unreachable"
# and must survive untouched - hence the explicit comparison, and the
# final translation of inf to -1.
def min_coins(coins, amount):
    INF = float('inf')
    dp = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1
    return dp[amount] if dp[amount] < INF else -1

# LIS SHAPE - longest strictly increasing subsequence
# O(n^2) definition-first version: dp[i] = longest LIS ENDING at i.
def lis_quadratic(arr):
    dp = [1] * len(arr)
    for i in range(len(arr)):
        for j in range(i):
            if arr[j] < arr[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp, default=0)

# O(n log n) patience version: tails[k] = smallest possible tail of an
# increasing subsequence of length k+1. Each element REPLACES the first
# tail >= it (keeping tails minimal) or extends. len(tails) is the answer -
# note tails itself is NOT the subsequence, only its length is meaningful.
import bisect
def lis_fast(arr):
    tails = []
    for x in arr:
        i = bisect.bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)            # x extends the longest subsequence
        else:
            tails[i] = x               # x is a cheaper tail for length i+1
    return len(tails)

# PARTITION / WORD-SPLIT - can s be segmented into dictionary words?
# dp[i] = "the prefix of length i is segmentable". Try every last word.
def can_split(s, words):
    words = set(words)                 # O(1) membership
    dp = [False] * (len(s) + 1)
    dp[0] = True                       # empty prefix: vacuously segmentable
    for i in range(1, len(s) + 1):
        for j in range(i):
            if dp[j] and s[j:i] in words:   # valid prefix + one valid word
                dp[i] = True
                break
    return dp[len(s)]

# EXPAND AROUND CENTER - longest palindromic substring, O(n^2), O(1) space
# Same chapter, not really DP. 2n-1 centers: each char and each gap.
# The center // 2, (center + 1) // 2 trick handles odd and even in one loop.
def longest_palindrome(s):
    best = ''
    for center in range(2 * len(s) - 1):
        l, r = center // 2, (center + 1) // 2
        while l >= 0 and r < len(s) and s[l] == s[r]:
            l -= 1
            r += 1
        if r - l - 1 > len(best):      # the loop overshoots by one each side
            best = s[l + 1:r]
    return best`,
    variants: [
      'Fibonacci shape: two rolling variables',
      'Take-or-skip: rolling (skip, take) pair',
      'Unbounded knapsack: dp over amounts, inner loop over choices',
      'LIS: O(n^2) dp-ending-at-i, or O(n log n) patience tails',
      'Partition / word-split: dp over prefix lengths',
      'Expand-around-center for palindrome substrings (2n - 1 centers)',
    ],
    edgeCases: [
      'Empty input - the base case alone should produce the answer',
      'Single element - dp[0] / first iteration must stand alone',
      '"Ways" problems: base case is 1 (one way to make nothing), not 0',
      'Unreachable states - the sentinel must survive to the end, then translate (-1)',
      'All-negative arrays in max-sum shapes - initialize from the data, not from 0',
    ],
    complexity: { time: 'O(n) rolling shapes; O(n * amount) knapsack; O(n^2) or O(n log n) LIS', space: 'O(n) arrays, frequently O(1) after rolling' },
    mistakes: [
      'Writing code before defining dp[i] in words - the recurrence comes out wrong',
      '"Ways" base case set to 0 - everything downstream becomes 0',
      'Letting the INF sentinel leak into the returned answer',
      'Patience LIS: bisect_right instead of bisect_left silently allows equal elements (non-strict)',
      'Returning dp[n - 1] vs dp[n] - know whether your index means position or length',
    ],
    cheatSheet:
      'Say dp[i] in words first. Five shapes cover the chapter: Fibonacci (roll two vars), take-or-skip (roll skip/take), unbounded knapsack (amounts x choices, INF sentinel), LIS (n^2 dp or patience tails + bisect_left), partition (prefix dp, dp[0] = True). Ways-base-case = 1. Top-down + cache when the loop fights you.',
  },

  s14: {
    id: 's14',
    pattern: '2-D Dynamic Programming',
    readMinutes: 10,
    definition:
      'dp indexed by two axes - usually prefix lengths of two strings, row/col of a grid, or item-index/capacity. The crucial convention: for strings, dp indices are LENGTHS, so dp[i][j] talks about a[i-1] and b[j-1], and row/column 0 represents an empty string. Get that offset right and the rest is bookkeeping.',
    signals: [
      'Two strings compared (edit distance, common subsequence, matching)',
      'Grid paths (min cost, count routes)',
      'Items vs capacity (knapsack, subset-sum)',
      'Intervals where the answer splits at an interior point',
      'Any state that genuinely needs two coordinates to describe',
    ],
    pythonTemplate: `# TWO-STRING DP - edit distance (min insertions/deletions/replacements)
# dp[i][j] = edits to turn the first i chars of a into the first j chars
# of b. Indices are LENGTHS: row/col 0 = empty prefix, chars are a[i-1], b[j-1].
def edit_distance(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i                   # empty b: delete all i chars
    for j in range(n + 1):
        dp[0][j] = j                   # empty a: insert all j chars
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:           # chars match - free move
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(
                    dp[i - 1][j - 1],          # replace a[i-1] with b[j-1]
                    dp[i - 1][j],              # delete a[i-1]
                    dp[i][j - 1],              # insert b[j-1]
                )
    return dp[m][n]

# LONGEST COMMON SUBSEQUENCE - the other canonical two-string recurrence
# Match -> extend the diagonal; mismatch -> best of dropping one char.
def lcs(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]

# GRID DP - min path sum, top-left to bottom-right, moving right/down only
# Each cell's best = its own cost + the cheaper of the two ways in.
# Edges have only one way in - the INF guards express that.
def min_path_sum(grid):
    R, C = len(grid), len(grid[0])
    INF = float('inf')
    dp = [[0] * C for _ in range(R)]
    for i in range(R):
        for j in range(C):
            if i == 0 and j == 0:
                dp[i][j] = grid[i][j]
                continue
            from_up   = dp[i - 1][j] if i > 0 else INF
            from_left = dp[i][j - 1] if j > 0 else INF
            dp[i][j] = grid[i][j] + min(from_up, from_left)
    return dp[R - 1][C - 1]

# KNAPSACK ON ONE ROW - the direction of the inner loop IS the semantics
# 0/1 (each item once): iterate capacity HIGH -> LOW, so dp[w - wt] still
# holds the PREVIOUS item-row and the item cannot be counted twice.
def knapsack_01(items, cap):           # items = [(weight, value), ...]
    dp = [0] * (cap + 1)
    for wt, val in items:
        for w in range(cap, wt - 1, -1):       # high -> low: once per item
            dp[w] = max(dp[w], dp[w - wt] + val)
    return dp[cap]

# Unbounded (reuse allowed): LOW -> HIGH, so dp[a - c] can already include
# the same coin - reuse is exactly what forward iteration permits.
def coin_ways(coins, amount):          # count combinations (order ignored)
    ways = [1] + [0] * amount          # one way to make 0: use nothing
    for c in coins:                    # coins OUTER = combinations;
        for a in range(c, amount + 1): # amounts outer would count orderings
            ways[a] += ways[a - c]
    return ways[amount]

# INTERVAL DP - sketch
# dp[l][r] = best for the subarray (l, r). Choose the LAST event k inside;
# both sides become independent subproblems. Iterate by increasing window
# length so smaller intervals are ready.
#   for length in 2..n:
#     for l in 0..n - length:
#       r = l + length
#       dp[l][r] = best over k in (l, r) of dp[l][k] + dp[k][r] + cost(l, k, r)

# REGEX-STYLE MATCH - case split on the pattern char, for reference
# dp[i][j] = does p[:j] match s[:i]?
#   p[j-1] is a normal char or '.': dp[i][j] = dp[i-1][j-1] and char-match
#   p[j-1] == '*' (applies to p[j-2]):
#       dp[i][j] = dp[i][j-2]                      (use the pair zero times)
#                  or (char-match and dp[i-1][j])  (consume one s char, keep pair)`,
    variants: [
      'Two-string DP over prefix lengths (edit distance, LCS, distinct subsequences)',
      'Grid DP from neighbors (min path, unique paths)',
      '0/1 knapsack: one row, capacity high -> low',
      'Unbounded knapsack: one row, capacity low -> high; loop order picks combinations vs orderings',
      'Interval DP: choose the last split, grow by window length',
      'Match-state DP for regex/wildcard patterns',
    ],
    edgeCases: [
      'Either string empty - row 0 / column 0 carry the whole answer',
      'Single row or column grid - the edge initialization is the entire path',
      'Item heavier than capacity - the range() bound skips it silently; confirm that is intended',
      'Coin ways: loop order flipped counts orderings instead of combinations',
      'Interval DP: off-by-one on whether endpoints are inside the interval',
    ],
    complexity: { time: 'O(m * n) two-string and grid; O(n * cap) knapsack; O(n^3) interval', space: 'O(m * n), usually compressible to one or two rows' },
    mistakes: [
      'Indexing strings with i instead of i - 1 - the single most common 2-D DP bug',
      'Skipping the dp[i][0] / dp[0][j] initialization for edit distance',
      'Knapsack 0/1 with a forward inner loop - items silently get reused',
      'Compressing to one row before the 2-row version works',
      'Regex DP: forgetting the use-zero-times branch of the star',
    ],
    cheatSheet:
      'Indices are LENGTHS for string DP: dp[i][j] pairs with a[i-1], b[j-1]; row/col 0 = empty. Match moves diagonally; skips move straight. Grid: cell cost + min of the ways in. Knapsack on one row: high->low = use once, low->high = reuse; coins-outer counts combinations. Interval: pick the last split, grow lengths.',
  },

  s15: {
    id: 's15',
    pattern: 'Greedy',
    readMinutes: 7,
    definition:
      "Commit to the locally best choice and never revisit it. Only valid when local-best provably composes into global-best - so the work is recognizing a canonical greedy shape (or finding the counterexample that says it's actually DP). The payoff: O(n) one-pass solutions with O(1) state.",
    signals: [
      'Maximize picks from intervals / schedule without overlap',
      'Can you reach the end / minimum number of jumps',
      'Best single buy-sell spread / max subarray',
      'Partition into fewest pieces under a constraint',
      'A feasibility sweep where failure tells you where to restart',
    ],
    pythonTemplate: `# RUNNING EXTREMUM - best single buy-sell profit
# One pass: the best sale at day i uses the cheapest buy BEFORE i.
# Track that one fact; everything else about the past is irrelevant.
def max_profit(prices):
    cheapest = float('inf')
    profit = 0
    for p in prices:
        cheapest = min(cheapest, p)            # best buy so far
        profit = max(profit, p - cheapest)     # best sale ending today
    return profit

# RUNNING-WITH-RESET (Kadane) - max sum of a contiguous subarray
# run = best sum ENDING here. A negative running prefix can only drag down
# whatever follows, so starting fresh at x beats extending: max(x, run + x).
# Initialize from the DATA, not 0 - all-negative arrays must still answer.
def max_subarray(arr):
    best = run = arr[0]
    for x in arr[1:]:
        run = max(x, run + x)          # extend, or abandon the burdened prefix
        best = max(best, run)
    return best

# FARTHEST-REACHABLE - can you jump from index 0 to the end?
# Maintain one number: the farthest index reachable so far. If the scan
# ever stands beyond it, the gap is unbridgeable - no lookahead needed.
def can_reach_end(arr):
    reach = 0
    for i, step in enumerate(arr):
        if i > reach:
            return False               # standing on an unreachable index
        reach = max(reach, i + step)
    return True

# MINIMUM JUMPS - layered version of the same idea
# cur_end closes the window the current jump can cover; crossing it
# commits one more jump, extending the window to the best seen so far.
def min_jumps(arr):
    jumps = cur_end = far = 0
    for i in range(len(arr) - 1):
        far = max(far, i + arr[i])
        if i == cur_end:               # current jump exhausted
            jumps += 1
            cur_end = far
    return jumps

# SCHEDULE BY END TIME - max count of non-overlapping intervals
# Sort by END: the meeting that finishes earliest leaves maximal room, and
# an exchange argument shows no other first choice can ever beat it.
def max_non_overlapping(intervals):
    intervals.sort(key=lambda iv: iv[1])
    count = 0
    free_at = float('-inf')
    for s, e in intervals:
        if s >= free_at:               # fits after the last accepted one
            count += 1
            free_at = e
    return count

# LAST-OCCURRENCE PARTITIONING - cut s into the most pieces such that no
# letter spans two pieces. A piece can close only once the scan passes the
# last occurrence of every letter inside it.
def partition_sizes(s):
    last = {c: i for i, c in enumerate(s)}     # final position of each char
    sizes = []
    start = end = 0
    for i, c in enumerate(s):
        end = max(end, last[c])        # piece must stretch to cover c fully
        if i == end:                   # nothing inside points past here
            sizes.append(end - start + 1)
            start = i + 1
    return sizes

# FEASIBILITY SWEEP - gas station: which start completes the loop?
# Two facts make it O(n): (1) total gas >= total cost guarantees SOME
# start works; (2) if the tank dies at station i, no start in between
# could have survived past i either (they'd arrive with even less) -
# so jump the candidate straight to i + 1.
def start_station(gas, cost):
    if sum(gas) < sum(cost):
        return -1
    tank = 0
    start = 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:
            tank = 0
            start = i + 1              # everything in between is also dead
    return start`,
    variants: [
      'Running extremum: one tracked fact (cheapest so far, best so far)',
      'Running-with-reset / Kadane: abandon a prefix that hurts',
      'Farthest-reachable: one reach pointer; layered version counts jumps',
      'Sort by end time for interval selection',
      'Last-occurrence map for partitioning',
      'Feasibility sweep with a restart argument (gas station)',
    ],
    edgeCases: [
      'All-negative input - Kadane must initialize from arr[0], not 0',
      'Single element - usually the answer itself; jumps = 0 at length 1',
      'Already at the goal - reach problems return True before any work',
      'Ties in sort keys - confirm the tie order cannot change the answer',
      'No feasible answer - the sweep must return its sentinel, not a stale index',
    ],
    complexity: { time: 'O(n), plus O(n log n) when a sort leads', space: 'O(1) typical' },
    mistakes: [
      'Assuming greedy works without the exchange argument - hunt for a counterexample first; if one exists, it is DP',
      'Sorting intervals by start when the selection argument needs end',
      'Kadane initialized to 0 - silently wrong on all-negative input',
      'Reach problems: checking i > reach AFTER extending reach instead of before',
      'Gas station: re-testing every start - the restart-at-i+1 argument is the whole point',
    ],
    cheatSheet:
      'Greedy = one tracked fact + a proof you never need to look back. Profit: cheapest-so-far. Kadane: drop a negative prefix, init from data. Reach: one farthest pointer; cross it = fail. Intervals: sort by END. Partition: last-occurrence map. Sweep: failure at i rules out every start before i. No proof? Then it is DP.',
  },

  s16: {
    id: 's16',
    pattern: 'Intervals',
    readMinutes: 6,
    definition:
      'Problems over [start, end] pairs: merge them, choose among them, count how many run at once. Step one is always a sort - by START to merge and sweep, by END to select greedily. Then a single pass with a small amount of carried state finishes the job.',
    signals: [
      'Merge overlapping intervals',
      'Insert an interval into a sorted non-overlapping list',
      'Meeting rooms: can attend all / minimum rooms needed',
      'Remove fewest intervals to eliminate overlap',
      'Peak number of simultaneous events',
    ],
    pythonTemplate: `# MERGE OVERLAPPING - sort by start, extend or flush, O(n log n)
# After sorting, an interval can only overlap the CURRENT tail - everything
# earlier is sealed. So one comparison per interval suffices.
def merge(intervals):
    intervals.sort(key=lambda iv: iv[0])
    merged = [list(intervals[0])]              # lists: the tail gets mutated
    for s, e in intervals[1:]:
        if s <= merged[-1][1]:                 # touches/overlaps the tail
            merged[-1][1] = max(merged[-1][1], e)   # max: tail may already
        else:                                  # cover this one entirely
            merged.append([s, e])
    return merged

# MIN REMOVALS FOR NO OVERLAP - keep the max, remove the rest
# Maximizing keeps = the s15 schedule-by-end-time greedy, then subtract.
def min_removals(intervals):
    intervals.sort(key=lambda iv: iv[1])
    kept = 0
    free_at = float('-inf')
    for s, e in intervals:
        if s >= free_at:
            kept += 1
            free_at = e
    return len(intervals) - kept

# MIN MEETING ROOMS - heap of end times, O(n log n)
# Sorted by start, the heap holds the end time of every meeting still
# running. The earliest-ending room (heap min) is the only one worth
# checking: if it is still busy, every room is.
import heapq
def min_rooms(intervals):
    intervals.sort(key=lambda iv: iv[0])
    rooms = []                                 # min-heap of end times
    for s, e in intervals:
        if rooms and rooms[0] <= s:            # earliest room frees in time
            heapq.heappop(rooms)               # reuse it (pop at most one -
        heapq.heappush(rooms, e)               # we only add one meeting)
    return len(rooms)                          # peak concurrency

# SWEEP LINE - same question via +1/-1 events
# Tuple sort puts (x, -1) before (x, +1): a meeting ending exactly when
# another starts frees its room FIRST - touching intervals do not overlap.
def peak_overlap(intervals):
    events = []
    for s, e in intervals:
        events.append((s, 1))
        events.append((e, -1))
    events.sort()
    peak = cur = 0
    for _, delta in events:
        cur += delta
        peak = max(peak, cur)
    return peak

# INSERT INTO SORTED NON-OVERLAPPING - three phases, O(n)
def insert(intervals, new):
    s, e = new
    out = []
    i = 0
    n = len(intervals)
    while i < n and intervals[i][1] < s:       # 1. strictly before new
        out.append(intervals[i])
        i += 1
    while i < n and intervals[i][0] <= e:      # 2. overlaps - absorb into new
        s = min(s, intervals[i][0])
        e = max(e, intervals[i][1])
        i += 1
    out.append([s, e])
    out.extend(intervals[i:])                  # 3. strictly after
    return out`,
    variants: [
      'Merge: sort by start, extend-or-flush against the tail',
      'Select / remove-fewest: sort by end, greedy keep',
      'Peak concurrency: heap of end times, or +1/-1 sweep line',
      'Three-phase insert (before / absorb / after)',
      'Weighted sweep: replace +1/-1 with arbitrary deltas',
    ],
    edgeCases: [
      'Empty input - merge as written indexes intervals[0]; guard before the sort',
      'Touching intervals (end == next start) - overlap or not is a CONVENTION; pick <=  vs < once and follow it everywhere',
      'Identical intervals and full containment - the max() in merge handles both',
      'New interval beyond either end of the list - phases 1 or 2 simply consume nothing',
      'Unsorted input - every template above assumes you sorted first',
    ],
    complexity: { time: 'O(n log n) - the sort dominates every pattern here', space: 'O(n) output / heap / events' },
    mistakes: [
      'Not sorting, or sorting by the wrong endpoint for the task at hand',
      'Merging with assignment instead of max() - containment cases shrink the tail',
      'Inconsistent <= vs < at touching boundaries across one solution',
      'Heap version: popping every freed room instead of at most one per arrival',
      'Sweep events ordered (start before end) at equal coordinates - touching intervals falsely overlap',
    ],
    cheatSheet:
      'Sort first: by START to merge/sweep, by END to select. Merge: compare to the tail only, extend with max. Fewest removals = total minus the by-end greedy keeps. Rooms = heap of end times (pop at most one per meeting) or a +1/-1 sweep with ends sorting first. Insert = before / absorb / after.',
  },

  s17: {
    id: 's17',
    pattern: 'Math & Geometry',
    readMinutes: 7,
    definition:
      'Direct simulation and numeric reasoning - no single unifying trick, but a small kit of idioms: in-place matrix moves (transpose + reverse), boundary-shrinking traversal, binary exponentiation, manual carry arithmetic, and cycle detection on generated sequences.',
    signals: [
      'Rotate / transpose a matrix in place',
      'Spiral or layered traversal',
      'Compute x^n faster than n multiplications',
      'Digit manipulation / add one / big numbers as arrays',
      'A repeated transformation that might loop forever',
    ],
    pythonTemplate: `# ROTATE 90 DEGREES CLOCKWISE, IN PLACE - transpose, then reverse each row
# Two simple involutions compose into the rotation - far easier to get
# right under pressure than the four-way cyclic swap.
def rotate(matrix):
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):      # j > i: touch each pair once
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
    for row in matrix:
        row.reverse()
# Counterclockwise: transpose + reverse each COLUMN (or reverse rows first).

# SPIRAL ORDER - four boundaries shrinking inward
# The two guards matter: after consuming the top row and right column the
# region may be empty, and without the checks a single row/column is
# walked twice in opposite directions.
def spiral(matrix):
    out = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            out.append(matrix[top][c])
        top += 1
        for r in range(top, bottom + 1):
            out.append(matrix[r][right])
        right -= 1
        if top <= bottom:              # guard: row may be gone
            for c in range(right, left - 1, -1):
                out.append(matrix[bottom][c])
            bottom -= 1
        if left <= right:              # guard: column may be gone
            for r in range(bottom, top - 1, -1):
                out.append(matrix[r][left])
            left += 1
    return out

# BINARY EXPONENTIATION - x^n in O(log n) multiplications
# Square x once per bit of n; multiply into the result only for set bits.
# x^13 = x^8 * x^4 * x^1 because 13 = 0b1101.
def power(x, n):
    if n < 0:
        x = 1 / x                      # x^-n = (1/x)^n
        n = -n
    result = 1
    while n:
        if n & 1:
            result *= x                # this bit contributes
        x *= x                         # x, x^2, x^4, x^8, ...
        n >>= 1
    return result
# Modular variant: take % mod after every multiply to keep numbers small.

# CARRY PROPAGATION - add one to a number stored as a digit array
# Walk from the least significant end; a digit under 9 absorbs the carry
# and ends it. Falling off the left edge means all nines: 999 -> 1000.
def plus_one(digits):
    for i in range(len(digits) - 1, -1, -1):
        if digits[i] < 9:
            digits[i] += 1
            return digits              # carry absorbed - done
        digits[i] = 0                  # 9 + 1: write 0, keep carrying
    return [1] + digits                # carry survived every digit

# CYCLE DETECTION ON A GENERATED SEQUENCE - e.g. repeated digit-square sums
# Any deterministic step function on a finite space either reaches a fixed
# point or enters a loop. A seen-set distinguishes the two. (Floyd slow/fast
# does it in O(1) space - same trick as linked-list cycles.)
def digit_square_sum(n):
    total = 0
    while n:
        n, d = divmod(n, 10)
        total += d * d
    return total

def reaches_one(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = digit_square_sum(n)
    return n == 1`,
    variants: [
      'Rotation = transpose + reverse (rows for CW, columns for CCW)',
      'Spiral = four shrinking boundaries with the two single-row/column guards',
      'Binary exponentiation; modular variant reduces at every step',
      'Carry propagation right-to-left; prepend the surviving carry',
      'Cycle detection: seen-set, or Floyd for O(1) space',
      'Coordinate hashing for geometric counting (store points in a set, look up completions)',
    ],
    edgeCases: [
      'Single row / single column matrix - this is what the spiral guards are for',
      'n = 0 in power - the loop body never runs; result 1 is correct',
      'Negative exponent - invert the base, negate n first',
      'All-nines in carry problems - the answer grows a digit',
      '1 x 1 matrix - rotation and spiral must both no-op gracefully',
    ],
    complexity: { time: 'O(log n) power; O(R * C) matrix walks; O(d) digit ops', space: 'O(1) in-place; O(cycle length) for seen-sets' },
    mistakes: [
      'Transposing with both loops from 0 - every pair swaps twice, net no-op',
      'Spiral without the two guards - single rows/columns emitted twice',
      'power(): forgetting negative n entirely',
      'Carry: returning inside the loop but forgetting the all-nines fallthrough',
      'Sequence problems: no cycle check, just an infinite while loop',
    ],
    cheatSheet:
      'Rotate = transpose (j > i!) + reverse rows. Spiral = top/bottom/left/right shrinking with two emptiness guards. x^n = square per bit, multiply on set bits, invert for negative n. Carry: right to left, early return when absorbed, prepend if it survives. Generated sequences: seen-set or Floyd before assuming termination.',
  },

  s18: {
    id: 's18',
    pattern: 'Bit Manipulation',
    readMinutes: 6,
    definition:
      "Operate on the binary representation directly: AND masks, OR sets, XOR toggles and cancels, shifts multiply and divide by powers of two. A few identities (x ^ x = 0, n & (n-1) clears the lowest set bit) solve a surprising number of problems in O(1) space. One Python caveat: ints are arbitrary precision, so 'overflow' must be simulated with a mask.",
    signals: [
      'Everything appears twice except one - find it',
      'Count set bits / Hamming weight, for one number or all 0..n',
      'Missing number in a known range',
      'Arithmetic without + or -',
      'Reverse bits / fixed-width tricks',
      'Enumerate all subsets of <= ~20 items',
    ],
    pythonTemplate: `# THE OPS
# &  AND   keep bits present in both     - masking
# |  OR    keep bits present in either   - setting
# ^  XOR   keep bits that differ         - toggling, canceling pairs
# ~  NOT   flip all bits; Python: ~x == -(x + 1), sign-extended
# x << k  multiply by 2^k        x >> k  floor-divide by 2^k

# SINGLE BIT i
check  = (x >> i) & 1
setb   = x | (1 << i)
clear  = x & ~(1 << i)
toggle = x ^ (1 << i)

# XOR CANCELLATION - the element appearing once among pairs, O(n) / O(1)
# x ^ x = 0 and x ^ 0 = x, and XOR is order-independent - so XOR-ing
# everything makes the pairs annihilate, leaving the singleton.
def single_number(arr):
    acc = 0
    for x in arr:
        acc ^= x
    return acc

# MISSING NUMBER in 0..n - same cancellation against the full range
# XOR all indices AND all values; every present number cancels its index,
# and the missing value is what survives.
def missing_number(arr):
    acc = len(arr)                     # the one index with no loop iteration
    for i, x in enumerate(arr):
        acc ^= i ^ x
    return acc

# LOWEST-SET-BIT IDIOMS
# n & (n - 1)  clears the lowest set bit: subtracting 1 flips the trailing
#              10...0 to 01...1, and AND erases the whole tail.
# n & -n       isolates it instead (two's complement mirror trick).
def popcount(n):
    count = 0
    while n:
        n &= n - 1                     # one set bit vanishes per iteration
        count += 1
    return count                       # loops only popcount(n) times

# COUNT BITS FOR ALL 0..n - O(n) via a one-line recurrence
# i and i >> 1 share every bit except i's lowest - so the count is
# inherited plus that one bit.
def count_all_bits(n):
    bits = [0] * (n + 1)
    for i in range(1, n + 1):
        bits[i] = bits[i >> 1] + (i & 1)
    return bits

# REVERSE 32 BITS - shift out of one end, into the other
def reverse_bits(n):
    res = 0
    for _ in range(32):
        res = (res << 1) | (n & 1)     # make room, append n's lowest bit
        n >>= 1
    return res

# ADD WITHOUT '+' - XOR is a half-adder, AND << 1 is the carry
# Repeat until the carry drains. The 32-bit masks exist ONLY because
# Python ints never overflow - they simulate a fixed register, and the
# final compare converts back to a signed value.
def add(a, b):
    MASK = 0xFFFFFFFF
    while b:
        a, b = (a ^ b) & MASK, ((a & b) << 1) & MASK
    return a if a <= 0x7FFFFFFF else ~(a ^ MASK)   # reinterpret as signed

# BITMASK SUBSET ENUMERATION - every subset of n items (n <= ~20)
# Each integer 0 .. 2^n - 1 IS a subset: bit i set = item i included.
def all_subsets(items):
    n = len(items)
    out = []
    for mask in range(1 << n):         # 2^n masks
        subset = [items[i] for i in range(n) if mask & (1 << i)]
        out.append(subset)
    return out`,
    variants: [
      'XOR cancellation: lone element, missing number, two lone elements (split by a differing bit)',
      'n & (n - 1) to count or test bits; n & -n to isolate the lowest',
      'bits[i] = bits[i >> 1] + (i & 1) for all-numbers popcount',
      'Fixed-width simulation with 0xFFFFFFFF masks',
      'Bitmask subset enumeration for small n',
    ],
    edgeCases: [
      'Negative numbers - Python sign-extends ~ infinitely; mask to fixed width first',
      'n = 0 - popcount 0, reverse 0, empty subset all valid',
      'Result that should be negative after masked arithmetic - reinterpret via ~(a ^ MASK)',
      'Mask enumeration off-by-one - range(1 << n), not range((1 << n) + 1)',
      'Shifting beyond width - Python never truncates on its own; the mask does it',
    ],
    complexity: { time: 'O(1) per op; O(popcount) for the n & (n-1) loop; O(2^n * n) subset enumeration', space: 'O(1)' },
    mistakes: [
      'Confusing & with and, | with or - bitwise vs boolean are different operators',
      'Fixed-width problems without masking - negative inputs loop forever in add()',
      'Expecting ~ to give the 32-bit complement - Python keeps infinite sign bits',
      'Operator precedence: == binds tighter than &; parenthesize (x & 1) == 0',
      'XOR tricks on data that is not actually paired - the identity needs exact pairs',
    ],
    cheatSheet:
      'x ^ x = 0 kills pairs; x ^ 0 = x keeps the survivor. n & (n-1) clears the lowest set bit; n & -n isolates it. Bit i: check (x >> i) & 1, set |=, clear &= ~, toggle ^=. Fixed width = mask 0xFFFFFFFF, sign via ~(a ^ MASK). Subsets of n <= 20 items = masks 0 .. 2^n - 1.',
  },
};

export const patternGuideIds = Object.keys(patternGuides);
