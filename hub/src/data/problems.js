// The LeetCode lists, in the order the problems are meant to be solved.
// One master order holds all of the NeetCode 150. The Core 81 is the Blind 75 in
// category order, minus three bit-manipulation problems (371, 190, 338), plus
// nine that patch thin patterns (155, 739, 704, 875, 146, 215, 78, 46, 994).
// Four problems sit outside their usual category so that each one comes after
// the problem it builds on: 23 (after the first heap problems), 212 (after Word
// Search), 53 (right before Maximum Product Subarray), 269 (end of Graphs).
//
// Problem details (name, URL, difficulty) come from neetcode.js by LeetCode
// number. `guide` is the section id in patternGuides.js.
//
// To change a list: edit the `lc` arrays below, or the sets under "which list". Everything else (the tracker,
// the daily plan, the counts) follows from this file.

import { neetcodeAll } from './neetcode.js';
import { planConfig as cfg } from '../lib/my.js';

const BY_LC = Object.fromEntries(neetcodeAll.map((p) => [p.lc, p]));

// ---------- which list ----------
// `list` in my/plan.json picks one of two. They are nested: the Core 81 and the
// NeetCode 150 use the same order below, so moving to the longer list keeps
// every check mark and only adds problems in between.
//
// There is no separate Blind 75 option on purpose. The Core 81 is the Blind 75
// with its gaps filled, and costs about five more hours: the Blind 75 has no
// plain binary search, no monotonic stack, no subsets or permutations, no LRU
// cache and no multi-source search, all of which are asked. The three problems
// it drops are bit tricks (371, 190, 338), which are rarely asked and are in
// the NeetCode 150 for anyone who wants them.
const CORE_81 = new Set([217, 242, 1, 49, 347, 271, 238, 128, 125, 15, 11, 121, 3, 424, 76, 20, 155, 739, 704, 153, 33, 875, 206, 21, 141, 143, 19, 146, 226, 104, 100, 572, 235, 102, 98, 230, 105, 124, 297, 208, 211, 215, 23, 295, 78, 46, 39, 79, 212, 200, 994, 133, 417, 207, 323, 261, 269, 70, 198, 213, 5, 647, 91, 322, 53, 152, 139, 300, 62, 1143, 55, 57, 56, 435, 252, 253, 48, 54, 73, 191, 268]);

export const LISTS = {
  core81: {
    title: 'Core 81',
    about: 'The Blind 75 with its gaps filled: nine problems added where it is thin (binary search, stacks, heaps, backtracking, an LRU cache) and three bit puzzles dropped.',
    has: (lc) => CORE_81.has(lc),
  },
  neetcode150: {
    title: 'NeetCode 150',
    about: 'All 150. The same patterns with about twice the practice on each, plus weighted graphs and harder dynamic programming.',
    has: () => true,
  },
};
export const listId = LISTS[cfg.list] ? cfg.list : 'core81';
export const list = { id: listId, ...LISTS[listId] };

const SECTION_DEFS = [
  {
    id: 'arrays', title: 'Arrays & Hashing', guide: 's1', lc: [217, 242, 1, 49, 347, 271, 238, 36, 128],
    blurb: 'The base layer. Trade space for time: put what you have seen into a set or dict so the next lookup is instant. Most screening questions live here.',
    tips: 'set(nums) to dedupe. A dict as a counter: counts[x] = counts.get(x, 0) + 1. A dict of lists for grouping. A dict key must be something that cannot change: a string or a tuple, never a list. sorted(items, key=lambda kv: kv[1], reverse=True).',
  },
  {
    id: 'pointers', title: 'Two Pointers', guide: 's2', lc: [125, 167, 15, 11, 42],
    blurb: 'Two indices walking one array, usually from opposite ends. On sorted data: sum too small, move the left one up; too big, move the right one down.',
    tips: 'while left < right. s[i].isalnum() and s[i].lower() for cleaning strings. Sort first with nums.sort() when order does not matter.',
  },
  {
    id: 'window', title: 'Sliding Window', guide: 's3', lc: [121, 3, 424, 567, 76, 239],
    blurb: 'A stretch of the array that grows on the right and shrinks on the left. Either a fixed size, or the longest or shortest stretch that satisfies a rule. Nearly always a dict plus two indices.',
    tips: 'for right, ch in enumerate(s): grow, then while the window is invalid: shrink from left. Keep the answer with max(best, right - left + 1).',
  },
  {
    id: 'stack', title: 'Stack', guide: 's4', lc: [20, 155, 150, 739, 853, 22, 84],
    blurb: 'Last in, first out. The signals: matching pairs, "the next greater element", undoing the most recent thing. A stack that stays sorted (monotonic) answers next-greater questions in one pass.',
    tips: 'A Python list is the stack: stack.append(x), stack.pop(), stack[-1] to peek, "if stack:" to test for empty. Store indices, not values, when you need distances.',
  },
  {
    id: 'bsearch', title: 'Binary Search', guide: 's5', lc: [704, 74, 153, 33, 875, 981, 4],
    blurb: 'Halve the search space every step. Beyond sorted arrays, the bigger idea is searching on the answer: if you can check "does X work?" quickly, binary search the range of X.',
    tips: 'Pick one template and never change it: lo, hi = 0, len(a) - 1; while lo <= hi: mid = (lo + hi) // 2. Integer division is //. Know the loop by hand; bisect exists but interviewers ask for the loop.',
  },
  {
    id: 'linked', title: 'Linked List', guide: 's6', lc: [206, 21, 141, 143, 19, 138, 2, 287, 146, 25],
    blurb: 'Pointer rewiring. Two tricks cover most of it: a dummy node in front of the head so the head is not a special case, and slow and fast pointers for middles and cycles. Draw it before you code it.',
    tips: 'dummy = ListNode(); tail = dummy; ... return dummy.next. Save nxt = cur.next before you overwrite cur.next. "while fast and fast.next:" for slow and fast. LRU Cache: a dict plus a doubly linked list (know collections.OrderedDict exists, build it by hand anyway).',
  },
  {
    id: 'trees', title: 'Trees', guide: 's7', lc: [226, 104, 543, 110, 100, 572, 235, 102, 199, 1448, 98, 230, 105, 124, 297],
    blurb: 'The biggest section. Almost every tree problem is recursion: solve the left side, solve the right side, combine. Breadth-first for anything about levels. A binary search tree read in order is sorted.',
    tips: 'Base case first: "if not root: return ...". Level order with collections.deque: q.append(node), q.popleft(), and "for _ in range(len(q))" for one level. An inner function with nonlocal to carry a running best.',
  },
  {
    id: 'tries', title: 'Tries', guide: 's8', lc: [208, 211],
    blurb: 'A tree of letters, one level per character, for prefix questions. Small section. Word Search II, which combines a trie with backtracking, comes after Word Search in the backtracking section.',
    tips: 'A node is a dict of children plus an end-of-word flag: class TrieNode: def __init__(self): self.children = {}; self.end = False. Walk with node = node.children.setdefault(ch, TrieNode()).',
  },
  {
    id: 'heap', title: 'Heap / Priority Queue', guide: 's9', lc: [703, 1046, 973, 215, 621, 355, 23, 295],
    blurb: 'Always know the smallest (or largest) item without sorting everything. The signals: "kth largest", "top k", "merge k sorted", "running median".',
    tips: 'import heapq. heapq.heappush(h, x), heapq.heappop(h), heapq.heapify(lst), h[0] to peek. It is a min-heap only: push -x for a max-heap. Push tuples (priority, tiebreak, item) so that items are never compared directly.',
  },
  {
    id: 'backtracking', title: 'Backtracking', guide: 's10', lc: [78, 90, 46, 39, 40, 17, 79, 131, 51, 212],
    blurb: 'Depth-first search over choices: choose, recurse, undo. Subsets, permutations and combinations are the same template with a different rule for what you may choose next.',
    tips: 'path.append(x); recurse; path.pop(). Record a copy: result.append(path[:]). On a grid, mark the cell before recursing and restore it after.',
  },
  {
    id: 'graphs', title: 'Graphs', guide: 's11', lc: [200, 695, 994, 133, 286, 130, 417, 207, 210, 323, 261, 684, 127, 269],
    blurb: 'A grid is a graph: each cell is a node and its neighbours are edges. Depth-first to explore a region, breadth-first for shortest steps, topological sort for "this before that", union-find or DFS for counting connected groups.',
    tips: 'Build an adjacency dict: graph = {i: [] for i in range(n)}. A seen set. for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)). Breadth-first with collections.deque. Cycle detection in a directed graph needs three states, not two.',
  },
  {
    id: 'advgraphs', title: 'Advanced Graphs', guide: 's12', lc: [743, 1584, 787, 778, 332],
    blurb: 'Graphs whose edges have weights. Dijkstra finds shortest paths with a heap; Prim and Kruskal build a minimum spanning tree. Asked less often than the rest of the list, and mostly for roles that say so.',
    tips: 'heapq with (distance, node) tuples, and skip a node that is popped a second time. Build the graph as a dict from node to a list of (neighbour, weight). Union-find from the Graphs section is half of Kruskal.',
  },
  {
    id: 'dp1', title: '1-D Dynamic Programming', guide: 's13', lc: [70, 746, 198, 213, 5, 647, 91, 322, 53, 152, 139, 300, 416],
    blurb: 'The topic with the worst reputation and the most pattern. Every problem here is: the answer at position i depends on answers at earlier positions. Say what dp[i] means in one sentence before writing anything.',
    tips: 'dp = [0] * (n + 1). float("inf") for "not reachable". Often only the last two values are needed, so two variables replace the list. functools.lru_cache(None) on a recursive function is a fast way to check a recurrence.',
  },
  {
    id: 'dp2', title: '2-D Dynamic Programming', guide: 's14', lc: [62, 1143, 309, 518, 494, 97, 329, 72, 115, 312, 10],
    blurb: 'Two indices: a position in a grid, or a position in each of two strings. Draw the table by hand for a tiny input before coding.',
    tips: 'dp = [[0] * (cols + 1) for _ in range(rows + 1)]. Never [[0] * cols] * rows: that makes every row the same list.',
  },
  {
    id: 'greedy', title: 'Greedy', guide: 's15', lc: [55, 45, 134, 846, 1899, 763, 678],
    blurb: 'Take the locally best choice and never look back. Easy to get wrong: before trusting it, try to build an input where the greedy choice locks you out of a better answer.',
    tips: 'Usually one pass with one or two running values. If you reached for a table, it is probably dynamic programming instead.',
  },
  {
    id: 'intervals', title: 'Intervals', guide: 's16', lc: [57, 56, 435, 252, 253, 1851],
    blurb: 'Sort first, then sweep. Nearly every interval problem starts by sorting on the start time, and overlap is one comparison: this start is before the previous end.',
    tips: 'intervals.sort(key=lambda x: x[0]). Merge by comparing with result[-1]. For "how many rooms", sort starts and ends separately or use a heap of end times.',
  },
  {
    id: 'matrix', title: 'Math & Geometry', guide: 's17', lc: [202, 66, 48, 54, 73, 50, 43, 2013],
    blurb: 'Grid manipulation. Not much pattern, a lot of index care. Write the four boundaries down and shrink them one at a time.',
    tips: 'rows, cols = len(m), len(m[0]). Swap in place: a, b = b, a. Transpose then reverse each row to rotate. range(start, stop, -1) to walk backwards.',
  },
  {
    id: 'bits', title: 'Bit Manipulation', guide: 's18', lc: [136, 191, 338, 190, 268, 371, 7],
    blurb: 'Rarely asked, quick to learn. Two ideas carry both problems: n & (n - 1) clears the lowest set bit, and x ^ x is zero.',
    tips: 'n & 1 is the last bit, n >> 1 shifts right, a ^ b is exclusive or. bin(n).count("1") exists; do it by hand too.',
  },
];

// LeetCode Premium locks these seven. NeetCode hosts the same problems for free.
const FREE_URL = {
  286: 'https://neetcode.io/problems/islands-and-treasure',
  271: 'https://neetcode.io/problems/string-encode-and-decode',
  323: 'https://neetcode.io/problems/count-connected-components',
  261: 'https://neetcode.io/problems/valid-tree',
  269: 'https://neetcode.io/problems/foreign-dictionary',
  252: 'https://neetcode.io/problems/meeting-schedule',
  253: 'https://neetcode.io/problems/meeting-schedule-ii',
};

// ---------- time and difficulty estimates ----------
// One entry per problem: [difficulty 1-5, low minutes, high minutes, hard part].
//
// Who they are calibrated for: someone who has taken a data-structures course,
// is writing Python, is new to LeetCode, and is solving the list in this order
// with AI off. `pace` in my/plan.json scales them for anyone faster or slower. The clock runs from opening the problem to an accepted
// submission, including reading, a stated plan, debugging, and (if it comes to
// it) the 45-minute stuck rule followed by reading a solution and rewriting it.
//
// How each one was set:
//   - difficulty is the real difficulty at this point in the list, not
//     LeetCode's label. It counts three things: how hard the idea is to find,
//     how much code and bookkeeping the solution needs, and how many edge cases
//     bite. A problem right after one that teaches its idea is rated lower than
//     it would be cold (Palindromic Substrings after Longest Palindromic
//     Substring), and a section's first problem carries the cost of a new tool.
//   - low is a clean run: the idea comes within a few minutes and the first
//     version nearly works. high is a rough run: a wrong first approach, or the
//     45-minute stuck rule followed by reading a solution and rewriting it.
//   - The ranges were recalibrated against public data: the interview-pace
//     duration that the Grind 75 list publishes for each problem, LeetCode's
//     acceptance rates, and two controlled studies of how long students take.
//     Low is about 0.8 to 1.75 times the published duration by difficulty, high
//     about 2 to 2.75 times. A run that hits the stuck rule cannot cost less than
//     about 65 minutes, so no Medium or Hard has a high end below that. Where the
//     public duration looked too short for a problem rated 4 or 5 here, the low
//     end was left where it was.
//   - No public log of a learner's minutes per problem exists, so these are still
//     estimates. The spread between people is about a factor of two.
//   - hard part names where the time goes without giving the approach away.
//
// `pace` in my/plan.json scales all of them: after the first ten problems,
// compare real times with these and set pace to the ratio (1.3 for someone
// running 30 percent over, 0.8 for someone faster).
const ESTIMATES = {
  // Arrays & Hashing
  217: [1, 10, 30, 'nothing; it is the first submission'],
  242: [1, 10, 25, 'nothing'],
  1: [2, 10, 30, 'seeing that one pass is enough'],
  49: [2, 20, 65, 'choosing what to group by'],
  347: [3, 25, 65, 'picking the top k without sorting everything'],
  271: [3, 25, 65, 'designing a format that cannot be broken'],
  238: [3, 30, 70, 'doing it without division'],
  128: [3, 30, 75, 'getting to linear time'],
  // Two Pointers
  125: [1, 15, 35, 'cleaning the input'],
  15: [4, 35, 90, 'avoiding duplicate answers'],
  11: [3, 30, 75, 'arguing which pointer should move'],
  // Sliding Window
  121: [1, 15, 40, 'nothing'],
  3: [3, 30, 75, 'shrinking the window correctly'],
  424: [4, 50, 85, 'the rule for when a window is valid'],
  76: [5, 75, 120, 'bookkeeping while the window shrinks'],
  // Stack
  20: [1, 15, 40, 'nothing'],
  155: [2, 20, 65, 'reading the minimum in constant time'],
  739: [3, 30, 70, 'the first monotonic stack'],
  // Binary Search
  704: [1, 15, 35, 'off-by-one boundaries'],
  153: [3, 30, 70, 'deciding which half to keep'],
  33: [4, 45, 75, 'four cases, each with its own boundary'],
  875: [3, 25, 65, 'seeing that it is a search at all'],
  // Linked List
  206: [2, 15, 40, 'the order of the pointer updates'],
  21: [2, 15, 40, 'handling the head cleanly'],
  141: [2, 15, 35, 'nothing after the idea'],
  143: [4, 50, 80, 'three sub-problems in one'],
  19: [3, 20, 65, 'the edge case at the head'],
  146: [4, 60, 100, 'many small pointer operations that must all be right'],
  // Trees
  226: [1, 10, 25, 'nothing'],
  104: [1, 10, 25, 'nothing'],
  100: [1, 10, 25, 'nothing'],
  572: [2, 15, 40, 'a recursion inside a recursion'],
  235: [2, 20, 65, 'using the ordering instead of searching'],
  102: [2, 20, 65, 'processing exactly one level at a time'],
  98: [3, 25, 65, 'the check that looks right is wrong'],
  230: [3, 20, 65, 'stopping as soon as the answer is known'],
  105: [4, 50, 85, 'index bookkeeping'],
  124: [5, 65, 95, 'what a call returns versus what it records'],
  297: [4, 65, 95, 'designing the format and rebuilding in order'],
  // Tries
  208: [2, 30, 70, 'a new structure, otherwise mechanical'],
  211: [3, 30, 80, 'the wildcard'],
  // Heap
  215: [2, 25, 65, 'the first heap'],
  23: [4, 50, 80, 'a Python heap of mixed items'],
  295: [4, 55, 85, 'keeping two halves balanced'],
  // Backtracking
  78: [3, 30, 70, 'the first backtracking template'],
  46: [3, 25, 65, 'tracking what is already used'],
  39: [3, 25, 65, 'not producing the same combination twice'],
  79: [3, 30, 75, 'marking and unmarking cells'],
  212: [5, 80, 100, 'two techniques at once, and speed'],
  // Graphs
  200: [2, 25, 65, 'the first grid traversal'],
  994: [3, 30, 70, 'starting from every source at once'],
  133: [3, 25, 65, 'cycles while copying'],
  417: [4, 35, 85, 'working backwards'],
  207: [4, 35, 80, 'detecting a cycle when edges have a direction'],
  323: [2, 25, 65, 'building the graph from an edge list'],
  261: [3, 25, 65, 'two separate conditions'],
  269: [5, 90, 105, 'extracting the rules, then the edge cases'],
  // 1-D Dynamic Programming
  70: [1, 15, 40, 'the first recurrence'],
  198: [2, 20, 65, 'the take-or-skip choice'],
  213: [3, 20, 65, 'the circle'],
  5: [3, 30, 70, 'odd and even centres'],
  647: [2, 20, 65, 'nothing after the previous problem'],
  91: [4, 45, 75, 'zeros'],
  322: [3, 30, 70, 'the unreachable case'],
  53: [2, 20, 65, 'when to start over'],
  152: [4, 30, 80, 'negatives and zeros'],
  139: [3, 30, 75, 'defining the subproblem'],
  300: [3, 30, 70, 'defining the subproblem'],
  // 2-D Dynamic Programming
  62: [2, 20, 65, 'the first grid table'],
  1143: [3, 25, 70, 'a table over two strings'],
  // Greedy
  55: [3, 25, 65, 'resisting the urge to build a table'],
  // Intervals
  57: [3, 30, 75, 'three phases'],
  56: [2, 20, 65, 'comparing with the right neighbour'],
  435: [3, 25, 65, 'why the greedy choice is safe'],
  252: [1, 15, 35, 'nothing'],
  253: [3, 30, 75, 'counting overlaps'],
  // Math & Geometry
  48: [3, 25, 65, 'doing it in place'],
  54: [3, 25, 70, 'boundaries when the grid is not square'],
  73: [3, 25, 65, 'constant extra space'],
  // Bit Manipulation
  191: [1, 10, 25, 'nothing'],
  268: [1, 10, 25, 'nothing'],

  // ---------- added by the NeetCode 150 list ----------
  // Arrays & Hashing
  36: [2, 25, 65, 'naming the 3 by 3 box a cell belongs to'],
  // Two Pointers
  167: [2, 15, 65, 'trusting that moving one pointer cannot skip the answer'],
  42: [4, 55, 90, 'what decides how much water sits above one bar'],
  // Sliding Window
  567: [3, 25, 65, 'comparing letter counts without recounting the whole window'],
  239: [4, 65, 90, 'the largest value in the window without rescanning it'],
  // Stack
  150: [2, 25, 65, 'operand order for minus and divide, and division that truncates toward zero'],
  853: [3, 25, 65, 'why sorting by position turns it into one pass'],
  22: [3, 25, 65, 'the rule for when a closing bracket is allowed'],
  84: [5, 75, 120, 'how far each bar can stretch left and right, found in one pass'],
  // Binary Search
  74: [2, 20, 65, 'turning one index into a row and a column'],
  981: [3, 30, 80, 'finding the last timestamp at or before the one asked for'],
  4: [5, 80, 100, 'the search is over a split point, not a value'],
  // Linked List
  138: [3, 25, 65, 'pointing at copies that do not exist yet'],
  2: [2, 25, 65, 'the carry after both lists have run out'],
  287: [4, 50, 85, 'seeing a linked list in an array at all'],
  25: [4, 60, 90, 'reconnecting each reversed group to the nodes on both sides'],
  // Trees
  543: [2, 20, 50, 'the longest path may not pass through the root'],
  110: [2, 10, 30, 'returning the height and the verdict from the same call'],
  199: [2, 20, 65, 'a left branch that reaches deeper than the right one'],
  1448: [2, 20, 65, 'carrying the largest value seen on the way down'],
  // Heap / Priority Queue
  703: [2, 15, 40, 'why a small heap of size k gives the kth largest'],
  1046: [1, 10, 30, 'Python only has a min-heap'],
  973: [2, 25, 65, 'keeping only k items in the heap'],
  621: [4, 35, 90, 'which task runs next, and when a task becomes available again'],
  355: [3, 35, 90, 'the ten newest posts from many feeds without sorting them all'],
  // Backtracking
  90: [3, 20, 65, 'skipping a repeated value at the same depth only'],
  40: [3, 25, 65, 'each number used once while repeats in the input do not repeat an answer'],
  17: [2, 20, 65, 'the digit-to-letters table; the search itself is familiar by now'],
  131: [3, 25, 70, 'choosing where each piece ends'],
  51: [4, 60, 90, 'tracking attacked diagonals without scanning the board'],
  // Graphs
  695: [2, 20, 65, 'returning a count from the search'],
  286: [3, 25, 65, 'searching from every gate at the same time'],
  130: [3, 30, 75, 'which cells can never be captured'],
  210: [3, 25, 70, 'producing the order, not only detecting a cycle'],
  684: [2, 25, 65, 'knowing two nodes are already connected before adding an edge'],
  127: [4, 75, 90, 'finding neighbouring words without comparing every pair'],
  // Advanced Graphs
  743: [4, 35, 90, 'first shortest-path search with a heap'],
  1584: [4, 60, 100, 'a minimum spanning tree when every pair of points is an edge'],
  787: [4, 50, 100, 'the stop limit breaks the usual shortest-path search'],
  778: [4, 55, 85, 'the cost of a path is its worst cell, not a sum'],
  332: [5, 65, 95, 'using every ticket exactly once, in the smallest order'],
  // 1-D Dynamic Programming
  746: [1, 10, 25, 'where the top of the stairs is'],
  416: [4, 35, 80, 'restating it as reaching one target sum'],
  // 2-D Dynamic Programming
  309: [4, 50, 85, 'naming the states you can be in on a given day'],
  518: [3, 30, 75, 'counting each combination once, not once per ordering'],
  494: [3, 30, 70, 'what the state is when the running sum can go negative'],
  97: [3, 30, 75, 'the state is two positions; the third follows from them'],
  329: [4, 65, 90, 'reusing the answer for a cell when it is reached from another direction'],
  72: [4, 60, 100, 'what each of the three edits does to the two positions'],
  115: [5, 65, 95, 'a matching letter can be used or skipped'],
  312: [5, 80, 120, 'bursting changes the neighbours, so the usual way of splitting fails'],
  10: [5, 75, 120, 'a star can stand for nothing or for many'],
  // Greedy
  45: [3, 20, 65, 'counting jumps without trying every path'],
  134: [3, 25, 65, 'why one pass is enough to find the start'],
  846: [3, 25, 70, 'which card a group has to start from'],
  1899: [2, 20, 65, 'which triplets can never be used'],
  763: [3, 25, 65, 'knowing where a piece is allowed to end'],
  678: [4, 30, 80, 'a star can be three different things'],
  // Intervals
  1851: [5, 70, 115, 'answering many queries without scanning every interval for each'],
  // Math & Geometry
  202: [1, 15, 35, 'knowing when to stop'],
  66: [1, 10, 30, 'a number that is all nines'],
  50: [3, 20, 65, 'negative exponents, and far fewer than n multiplications'],
  43: [3, 30, 80, 'where each digit product lands in the result'],
  2013: [3, 25, 70, 'repeated points, and finding the other three corners quickly'],
  // Bit Manipulation
  136: [2, 10, 30, 'doing it with no extra memory'],
  338: [2, 10, 25, 'reusing the count of a smaller number'],
  190: [2, 10, 30, 'building the result one bit at a time'],
  371: [3, 25, 65, 'Python integers never overflow, so negative numbers need a mask'],
  7: [2, 20, 65, 'the sign, and a 32-bit limit that Python does not enforce'],
};

// Problems that a pattern guide works in full as one of its examples (the guide's code
// solves the problem as LeetCode states it, give or take the function's name). The guides
// teach a pattern by working some of the section's own problems, so for these the
// exercise is different: study the example, close the guide, and write it from memory.
// Claude's no-solutions rule covers every other problem. Keep this list in step with
// patternGuides.js when a guide's examples change.
export const WORKED_IN_GUIDE = new Set([
  1, 49, 347,                 // Arrays & Hashing
  167, 15, 11,                // Two Pointers
  239,                        // Sliding Window
  20, 84, 150,                // Stack
  875, 33,                    // Binary Search
  206, 21, 19, 138,           // Linked List
  104, 102, 543, 98, 105, 297, // Trees
  208, 211, 212,              // Tries (212 is listed under Backtracking)
  215, 23, 295,               // Heap
  78, 46, 39, 79,             // Backtracking
  200, 323, 210,              // Graphs
  70, 198, 322, 300, 139, 5,  // 1-D Dynamic Programming
  72, 1143, 518,              // 2-D Dynamic Programming
  121, 53, 55, 45, 763, 134,  // Greedy (121 and 53 are listed under other sections)
  435, 253,                   // Intervals
  48, 54, 50, 66, 202,        // Math & Geometry
  136, 268, 191, 338, 190,    // Bit Manipulation
]);

function problem(lc, sectionId) {
  const p = BY_LC[String(lc)];
  if (!p) throw new Error(`problems.js: LeetCode ${lc} is not in neetcode.js`);
  const e = ESTIMATES[lc];
  if (!e) throw new Error(`problems.js: LeetCode ${lc} has no entry in ESTIMATES`);
  return {
    id: p.id,
    lc: p.lc,
    name: p.name,
    url: p.url,
    difficulty: p.difficulty,
    premium: !!p.premium,
    freeUrl: FREE_URL[lc] || null,
    rating: e[0],          // real difficulty, 1 to 5
    range: [e[1], e[2]],   // minutes for a first attempt, clean run to rough run
    hardPart: e[3],
    worked: WORKED_IN_GUIDE.has(Number(lc)),
    section: sectionId,
  };
}

// every problem of every list, for totals and for comparing the lists
const allSections = SECTION_DEFS.map((s) => ({ ...s, problems: s.lc.map((n) => problem(n, s.id)) }));

function sectionsOf(id) {
  return allSections
    .map((s) => ({ ...s, problems: s.problems.filter((p) => LISTS[id].has(Number(p.lc))) }))
    .filter((s) => s.problems.length > 0)
    .map((s, i) => ({ id: s.id, num: i + 1, title: s.title, guide: s.guide, blurb: s.blurb, tips: s.tips, problems: s.problems }));
}

// size and first-attempt hours of each list, for the setup interview and the site
export const listSummaries = Object.keys(LISTS).map((id) => {
  const ps = sectionsOf(id).flatMap((s) => s.problems);
  const hours = (k) => Math.round(ps.reduce((n, p) => n + p.range[k], 0) / 60);
  return { id, title: LISTS[id].title, about: LISTS[id].about, count: ps.length, hours: [hours(0), hours(1)] };
});

// the chosen list
export const sections = sectionsOf(listId);

// the full list, in solving order
export const problems = sections.flatMap((s) => s.problems);
export const problemById = Object.fromEntries(problems.map((p) => [p.id, p]));
export const positionOf = Object.fromEntries(problems.map((p, i) => [p.id, i + 1]));

// Timed sets: two mediums that are NOT on the shorter lists, 70 minutes, no hints. They are an
// extra on the LeetCode page, not part of the plan. `after` is the LeetCode
// number of the last list problem that must be done before the set.
const SET_DEFS = [
  { id: 't1', title: 'Timed set 1', after: 875, lc: [167, 36] },
  { id: 't2', title: 'Timed set 2', after: 297, lc: [138, 199] },
  { id: 't3', title: 'Timed set 3', after: 269, lc: [973, 695] },
];
const EXIT_SET = { id: 'exit', title: 'Timed set 4', lc: [74, 22] };

function setOf(def) {
  return {
    id: def.id,
    title: def.title,
    after: def.after ? BY_LC[String(def.after)].name : null,
    problems: def.lc.map((n) => {
      const p = BY_LC[String(n)];
      if (!p) throw new Error(`problems.js: LeetCode ${n} is not in neetcode.js`);
      return { lc: p.lc, name: p.name, url: p.url, difficulty: p.difficulty };
    }),
  };
}

// Their problems are part of the NeetCode 150, so on that list they would not be unseen.
export const timedSets = listId === 'neetcode150' ? [] : [...SET_DEFS, EXIT_SET].map(setOf);
