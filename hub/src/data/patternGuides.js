// Pattern notes for the 18 sections of the problem list. Section ids match the
// `guide` field in problems.js (s1..s18).
//
// There is no code here and there never should be. An earlier version carried a
// runnable Python walkthrough for each pattern, and those walkthroughs were complete
// solutions to about 60 of the 150 list problems. The kit's rule is that the user
// solves the list themselves, gets a problem wrong, and learns from that, so the
// walkthroughs were removed.
//
// What is shown, and when (see components/PatternGuide.jsx):
//   - Before a section: `definition` (what the pattern is) and `signals` (when to
//     suspect it). Two minutes of reading.
//   - After every problem in the section is checked off: `variants`, `edgeCases`,
//     `mistakes`, `complexity` and `cheatSheet`. These name approaches, so showing
//     them earlier would give problems away.
// Claude follows the same split: it does not read out the after-notes for a section
// the user has not finished.

export const patternGuides = {
  s1: {
    id: 's1',
    pattern: 'Arrays & Hashing',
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
    definition:
      'Two indices moving over an array (toward each other, in tandem, or one per input) so that each step provably discards part of the search space. O(n) where enumerating pairs is O(n^2). Usually requires sorted input or some monotone structure to justify the discard.',
    signals: [
      'Sorted array (or you can sort without losing the answer)',
      'Palindrome check / reverse / rewrite in place',
      'Pair / triplet / k-tuple hitting a target',
      'Span / area / capacity between two indices',
      'Two sequences walked in parallel (merge, subsequence check)',
    ],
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
    definition:
      "Maintain a window [l, r] over a sequence: expand r one step at a time, shrink l only when the window breaks the constraint. Each index enters once and leaves once, so the whole scan is O(n) where brute-forcing every subarray is O(n^2). Works when the constraint is monotone: growing a bad window never fixes it.",
    signals: [
      '"Longest / shortest substring or subarray with property X"',
      '"Window of fixed size k" / "max sum of k consecutive"',
      '"Contains all characters of T" / "permutation of T present"',
      '"At most K distinct" / "at least K" / "exactly K"',
      'Contiguous + a constraint that only gets harder as the window grows',
    ],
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
    definition:
      'LIFO structure that always exposes "the most recent unresolved thing." Two families: matching (brackets, nesting - the top is the open waiting for its close) and the MONOTONIC STACK (each pop is the moment an element learns its next-greater/next-smaller neighbor). Both are O(n): every element is pushed and popped at most once.',
    signals: [
      'Matching / validating brackets and nested structure',
      'Next greater / next smaller element ("days until warmer")',
      'Largest rectangle / max span where an element is the extremum',
      'Evaluate expressions (RPN) / undo semantics',
      'Anything that pairs nested opens with closes',
    ],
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
    definition:
      'Halve the search space each step on a sorted or monotone domain - O(log n). Two distinct templates that should never blur together: EXACT FIND (locate a value, return -1 on miss) and LOWER BOUND (find the first index where a monotone predicate flips to True). Lower bound is also the engine for binary-search-on-the-answer.',
    signals: [
      'Sorted array - find a target or insertion point',
      '"Minimum / maximum X such that ..." with a feasibility test that is monotone in X',
      'Rotated sorted array - find target or minimum',
      'O(log n) explicitly demanded on a sorted structure',
      'Capacity / speed / threshold problems where more always = easier',
    ],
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
    definition:
      'Prefix tree: one node per character-step, children in a dict, a terminal flag marking word-ends. Insert and lookup are O(L) in the word length, independent of dictionary size, and shared prefixes are stored once. The structure to reach for when the query is about prefixes or many patterns at once.',
    signals: [
      'Autocomplete / dictionary / "starts with"',
      'Many words to find inside one text or grid simultaneously',
      'Add words then search with wildcards',
      'Word break / segmentation against a dictionary',
    ],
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
    definition:
      'Binary heap = "always hand me the smallest (or largest) thing so far" in O(log n) per insert/remove, O(1) peek. Python heapq is a min-heap over a plain list. The tool for top-K selection, merging sorted streams, running medians, and priority-driven graph algorithms.',
    signals: [
      'Top K / K closest / K most frequent',
      'Merge K sorted lists or streams',
      'Median of a stream / balance two halves',
      'Repeatedly take the best/next item, possibly pushing new work (scheduling)',
      'Dijkstra / Prim shape: explore cheapest-first',
    ],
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
    definition:
      'DFS over a decision tree with explicit undo: extend a partial solution one choice at a time, recurse, then revert the choice so the next sibling starts clean. The pattern for "enumerate ALL valid arrangements" - subsets, permutations, combinations, board search, constraint satisfaction.',
    signals: [
      'Subsets / combinations / permutations - "all of them"',
      '"All ways to ..." / "generate all valid ..."',
      'N-Queens / Sudoku / placement under constraints',
      'Path search in a grid where a cell may be used once per path',
      'Partition a string/array into valid pieces',
    ],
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
    definition:
      'Nodes and edges, almost always stored as an adjacency list (defaultdict(list)). Grids are graphs too - neighbors via direction offsets. Three workhorses: BFS (shortest path in unweighted graphs, level spread), DFS (components, flood fill, cycle detection), and topological sort (dependency order on DAGs).',
    signals: [
      'Grid regions: islands, flood fill, spreading processes',
      'Prerequisites / dependency order / "can you finish"',
      'Shortest path where every step costs the same',
      'Connected components / "are these linked"',
      'Cycle detection, bipartite checks, graph cloning',
    ],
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
    definition:
      "Weighted-graph algorithms: Dijkstra (shortest path, non-negative weights), Bellman-Ford (handles negatives), Prim and Kruskal (minimum spanning tree), union-find (incremental connectivity), and parametric search (binary search a threshold, test reachability). Each is a known shape - recognition is most of the battle.",
    signals: [
      'Weighted edges + "shortest / cheapest path" -> Dijkstra',
      'Negative weights or "at most k steps" -> Bellman-Ford',
      'Connect everything at minimum total cost -> MST (Prim / Kruskal)',
      'Edges arriving one at a time, "when do these become connected" -> union-find',
      '"Minimum threshold so that a path exists" -> binary search + BFS',
    ],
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
    definition:
      'Define dp[i] in words, express dp[i] using earlier entries, seed the base case, iterate so dependencies are ready. Most 1-D problems are one of five shapes: Fibonacci-style, take-or-skip, unbounded knapsack, LIS, or partition/word-split. Recognize the shape and the recurrence writes itself.',
    signals: [
      'Max / min / count-of-ways over a sequence, one decision per position',
      '"How many ways to reach / make / decode ..."',
      '"Longest increasing / chained subsequence"',
      'Take this element or skip it, with constraints between neighbors',
      '"Can this string be split into valid pieces"',
    ],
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
    definition:
      'dp indexed by two axes - usually prefix lengths of two strings, row/col of a grid, or item-index/capacity. The crucial convention: for strings, dp indices are LENGTHS, so dp[i][j] talks about a[i-1] and b[j-1], and row/column 0 represents an empty string. Get that offset right and the rest is bookkeeping.',
    signals: [
      'Two strings compared (edit distance, common subsequence, matching)',
      'Grid paths (min cost, count routes)',
      'Items vs capacity (knapsack, subset-sum)',
      'Intervals where the answer splits at an interior point',
      'Any state that genuinely needs two coordinates to describe',
    ],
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
    definition:
      "Commit to the locally best choice and never revisit it. Only valid when local-best provably composes into global-best - so the work is recognizing a canonical greedy shape (or finding the counterexample that says it's actually DP). The payoff: O(n) one-pass solutions with O(1) state.",
    signals: [
      'Maximize picks from intervals / schedule without overlap',
      'Can you reach the end / minimum number of jumps',
      'Best single buy-sell spread / max subarray',
      'Partition into fewest pieces under a constraint',
      'A feasibility sweep where failure tells you where to restart',
    ],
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
    definition:
      'Problems over [start, end] pairs: merge them, choose among them, count how many run at once. Step one is always a sort - by START to merge and sweep, by END to select greedily. Then a single pass with a small amount of carried state finishes the job.',
    signals: [
      'Merge overlapping intervals',
      'Insert an interval into a sorted non-overlapping list',
      'Meeting rooms: can attend all / minimum rooms needed',
      'Remove fewest intervals to eliminate overlap',
      'Peak number of simultaneous events',
    ],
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
    definition:
      'Direct simulation and numeric reasoning - no single unifying trick, but a small kit of idioms: in-place matrix moves (transpose + reverse), boundary-shrinking traversal, binary exponentiation, manual carry arithmetic, and cycle detection on generated sequences.',
    signals: [
      'Rotate / transpose a matrix in place',
      'Spiral or layered traversal',
      'Compute x^n faster than n multiplications',
      'Digit manipulation / add one / big numbers as arrays',
      'A repeated transformation that might loop forever',
    ],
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
