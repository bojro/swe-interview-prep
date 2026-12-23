# INTERVIEWER KEY: File descriptors and blocking I/O (systems block, operating systems)

Sealed. Read privately before a quiz that includes `file-descriptors-and-io`. Level: core. The durability
question (2) is the one that separates candidates. Two layers of buffering are involved and most people know
one.

## QUESTION 1
> What is a file descriptor, and what do descriptors 0, 1 and 2 refer to when a program starts?

**A strong answer at this level contains:**
- A non-negative integer that indexes a table the kernel keeps for each process. The entry points to an
  open-file object in the kernel, which holds the current offset and the access mode and refers to the file,
  pipe, socket or device.
- open, socket, pipe and accept return the lowest unused number; read, write and close take it.
- 0 is standard input, 1 is standard output, 2 is standard error. They are inherited from the parent,
  usually the shell.

**Usual wrong or shallow answers:**
- "A pointer to the file" or "the file's id on disk".
- Thinking descriptor numbers are global. Descriptor 3 in two processes are unrelated.

**Push with:**
1. "Two processes open the same file. Do they share a position in it? What about a parent and child after
   fork?" (Separate opens have separate offsets. After fork both descriptors refer to the same open-file
   object, so the offset is shared.)
2. "What happens if a program never closes its descriptors?" (It leaks them and eventually hits the
   per-process limit, reported as "too many open files". For a socket, the other side never sees the end of
   the stream.)

## QUESTION 2
> Your program writes a line to a file and the machine loses power a second later. Is the line on disk? What
> would you call to be sure, and what does that cost?

**A strong answer at this level contains:**
- Probably not. write copies the data into the kernel's page cache and returns; the kernel writes it to the
  device later, up to about thirty seconds later with Linux defaults.
- If the program writes through a buffered library (C stdio, a Python file object), the data may not have
  reached the kernel at all yet: it is in a buffer inside the process.
- To be sure: flush the library buffer (`fflush`, `f.flush()`), then call `fsync` on the descriptor
  (`os.fsync`). On Linux that returns after the device reports the data stored.
- Two extras, not required: on macOS `fsync` does not force the drive's own cache, and `fcntl` with
  `F_FULLFSYNC` does. For a newly created file the directory holding it has to be synced too, or the
  file's name can be lost.
- The cost: fsync waits for the device, around a millisecond on an SSD and around ten on a spinning disk, so
  a program that syncs every write does at most a few thousand writes a second. Databases group several
  commits into one sync for this reason.

**Usual wrong or shallow answers:**
- "Yes, write is synchronous."
- "Call flush" and stop there. flush only moves data from the process to the kernel.
- "Close the file." close does not force data to the device.

**Push with:**
1. "The process is killed but the machine stays up. Which data is lost?" (Only what was still in the
   process's own buffer. Anything already in the page cache will be written by the kernel.)
2. "Why does the kernel not go to the device on every write call?" (The device is far slower than memory.
   Batching makes I/O much faster, and many writes are overwritten or the file deleted before they would
   have been needed on disk.)

## QUESTION 3
> A read asks for 4,096 bytes and returns 100. Name two situations where that is normal, and say what
> correct code does next.

**A strong answer at this level contains:**
- Normal cases: fewer than 4,096 bytes remain before the end of the file; the descriptor is a pipe, socket
  or terminal, which return what is available now; the call was interrupted by a signal after some bytes
  arrived.
- A return of 0 means end of file (or the peer closed). An error is reported separately (-1 in C, an
  exception in Python).
- Correct code loops: it keeps reading and accumulating until it has what it needs or gets 0. It never
  assumes one read fills the buffer.

**Usual wrong or shallow answers:**
- "It is an error."
- Treating a short read as end of file.
- Looping but reading into the start of the buffer again, overwriting what arrived.

**Push with:**
1. "How does your loop tell 'no more data ever' from 'no data yet'?" (0 means end of stream. A blocking read
   does not return until at least one byte or the end arrives. A non-blocking read reports "would block" as
   an error.)
2. "Does the same apply to write?" (Yes for sockets and pipes: write may accept only part of the buffer, so
   code loops or uses a send-all helper. Regular files normally take everything.)

## GRADING THIS BLOCK
- **Solid:** knows a descriptor is a per-process index, separates the program's buffer from the kernel's
  page cache, names fsync and its cost, and loops on short reads.
- **Shaky:** says "flush" for durability, or knows short reads happen but not what 0 means.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
