Some linked-list questions ask about a position measured from the **end**, or need to read the list **backwards**. You cannot index a linked list, so two pointer tricks do the job in one pass with O(1) extra space.

Why care: "remove the nth node from the end" and "is this list a palindrome?" are frequent follow-ups once you know fast/slow pointers and reversal.

**Remove the nth node from the end.** The simple way takes two passes: count the length L, then walk L - n steps and unlink. The **gap pointer** does it in one pass:

```python
def remove_nth_from_end(head, n):
    dummy = Node(0)
    dummy.next = head
    fast = slow = dummy
    for _ in range(n + 1):
        fast = fast.next          # fast starts n + 1 ahead
    while fast:
        fast = fast.next          # both move together;
        slow = slow.next          # the gap never changes
    slow.next = slow.next.next    # unlink the target
    return dummy.next

# 1 → 2 → 3 → 4 → 5, n = 2   gives   1 → 2 → 3 → 5
```

When `fast` falls off the end, `slow` is exactly n + 1 nodes behind it: on the node **before** the target. The gap is n + 1, not n, because a delete needs the node before. The **dummy** (a fake node before the head) handles removing the head itself.

**Is the list a palindrome?** A palindrome reads the same both ways, like `1 → 2 → 3 → 2 → 1`. A singly linked list cannot walk backwards, so:

1. Find the middle with slow and fast pointers.
2. Reverse the second half, starting at the middle.
3. Walk one pointer from the head and one from the old tail, comparing values. Any mismatch means "not a palindrome".

**Cost.** Both techniques are **O(n) time** and **O(1) extra space**. Copying the values into an array also works, but costs O(n) memory. Reversing changes the input list, so reverse the half back if the caller still needs it.

> "For the nth from the end, start fast n + 1 nodes ahead of slow from a dummy and move both until fast falls off; slow is just before the target. For a palindrome, find the middle, reverse the second half and compare. One pass, O(1) space."
