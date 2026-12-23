# INTERVIEWER KEY: lab, TCP echo server and client (Python)

Sealed. Read privately when the user says they have finished the `tcp-echo` lab and asks for a review, and
not before. A user can pass every stated check in this lab with a client that is wrong; the review has to
find that.

## WHAT A CORRECT SOLUTION DOES
- Server: create the socket, set SO_REUSEADDR, bind to the loopback address, listen, then accept in a loop
  that never ends because of one client.
- For each client: read in a loop, send back exactly what was read using `sendall` (or a loop on `send`),
  stop when a read returns no bytes, close the client socket.
- A client that resets the connection or disappears raises an error in that client's handler only. The
  server carries on accepting.
- Client: connect, send every byte, read until the whole reply has arrived, compare.
- Handling several clients at the same time (a thread for each, as in the reference) is a bonus. The lab
  requires only that a second client is served after the first leaves.

## REFERENCE IMPLEMENTATION
The trap. A client that sends its whole message and only then starts reading works for small messages and
can hang for large ones. The server echoes while the client is still sending; if the client is not reading,
the echoed bytes fill the client's receive buffer and the server's send buffer, the server blocks in its
send and stops reading, the buffers in the other direction fill, and the client blocks in its send. Each is
waiting for the other to read.

On one machine the kernel's buffers are large, so the lab's one megabyte usually gets through. Measured for
this key on a Mac: a send-then-read client passed at 1 MB and at 8 MB and hung at 64 MB. So the lab's own
check does not prove the client correct; test the user's client with 64 MB.

The reference client sends from a second thread while the main thread reads. Other correct forms: send a
piece, read the same number of bytes back, repeat; or non-blocking sockets with `selectors`.

**`echo_server.py`**

```python
import socket
import threading


def handle(conn):
    """Echo everything one client sends until it closes or breaks the connection."""
    with conn:
        while True:
            try:
                data = conn.recv(65536)     # up to 64 KB; may return fewer bytes
                if not data:                # zero bytes: the client closed its side
                    return
                conn.sendall(data)          # sendall loops until every byte is sent
            except ConnectionError:         # reset or broken pipe: this client is gone
                return


def make_listener(host='127.0.0.1', port=5050):
    srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    srv.bind((host, port))
    srv.listen()
    return srv


def serve(srv):
    """Accept clients for ever, one thread for each.

    Closing srv from another thread ends the loop on macOS. On Linux a thread
    already blocked in accept is not woken by the close, so run this in a daemon
    thread, which ends with the program.
    """
    while True:
        try:
            conn, _addr = srv.accept()
        except OSError:                     # the listening socket was closed
            return
        threading.Thread(target=handle, args=(conn,), daemon=True).start()


if __name__ == '__main__':
    listener = make_listener()
    print('echo server on', listener.getsockname())
    try:
        serve(listener)
    except KeyboardInterrupt:
        pass
    finally:
        listener.close()
```

**`echo_client.py`**

```python
import socket
import sys
import threading


def echo(host, port, payload):
    """Send payload to the echo server and return the bytes that come back."""
    with socket.create_connection((host, port), timeout=10) as sock:
        # Send from a second thread. If this thread sent everything before reading
        # anything, a large payload could fill the buffers in both directions and
        # leave client and server each waiting for the other to read.
        def send_all():
            sock.sendall(payload)
            sock.shutdown(socket.SHUT_WR)   # tell the server no more is coming

        sender = threading.Thread(target=send_all)
        sender.start()

        chunks = []
        while True:
            data = sock.recv(65536)
            if not data:                    # the server closed after echoing everything
                break
            chunks.append(data)
        sender.join()
        return b''.join(chunks)


if __name__ == '__main__':
    message = (sys.argv[1] if len(sys.argv) > 1 else 'hello').encode()
    reply = echo('127.0.0.1', 5050, message)
    print('sent', len(message), 'bytes, got back', len(reply), 'ok' if reply == message else 'MISMATCH')
```

**`test_echo.py`**

```python
import os
import socket
import struct
import threading
import time

from echo_client import echo
from echo_server import make_listener, serve

listener = make_listener(port=0)            # port 0: the system picks a free port
host, port = listener.getsockname()
threading.Thread(target=serve, args=(listener,), daemon=True).start()

# 1. a small message, then a second client after the first has gone
assert echo(host, port, b'hello') == b'hello'
assert echo(host, port, b'second client') == b'second client'

# 2. one megabyte of random bytes comes back intact
big = os.urandom(1 << 20)
assert echo(host, port, big) == big

# 3. a client that vanishes: send a little, then reset the connection without reading
rude = socket.create_connection((host, port))
rude.sendall(b'x' * 100_000)
# struct linger is two ints on Linux and macOS, two 16-bit fields on Windows
linger = struct.pack('HH' if os.name == 'nt' else 'ii', 1, 0)
rude.setsockopt(socket.SOL_SOCKET, socket.SO_LINGER, linger)
rude.close()                                # with linger 0 this sends a reset
time.sleep(0.2)
assert echo(host, port, b'still alive') == b'still alive'

# 4. several clients at the same time
results = {}
def one(n):
    data = bytes([n]) * 200_000
    results[n] = echo(host, port, data) == data
threads = [threading.Thread(target=one, args=(n,)) for n in range(5)]
for t in threads:
    t.start()
for t in threads:
    t.join(timeout=30)
assert results == {n: True for n in range(5)}

listener.close()
print('ok: echo server passed 4 checks on port', port)
```

## HOW TO TEST IT
Put the three files in one folder and run:

```
python3 test_echo.py
```

The test starts the server in a thread on a port chosen by the system (port 0), so nothing has to be started
by hand and nothing is left running. It was run for this key (Python 3.15.2) and printed `ok: echo server passed
4 checks`. By hand: `python3 echo_server.py` in one terminal and `python3 echo_client.py hello` in another.

For the user's version: run their server and client as they describe, then (1) connect a second client after
the first, (2) send 1 MB and compare, (3) send 64 MB with a ten-second timeout on the client, (4) kill a client
in the middle of a send with Ctrl-C and connect again, (5) stop the server and start it again at once.

## MISTAKES TO LOOK FOR IN THE USER'S VERSION
- `send` used and its return value ignored. It may send only part of the data.
- One `recv(1024)` treated as the whole message, or `recv(1048576)` assumed to return a megabyte.
- An empty result from `recv` treated as "nothing yet" and retried. After the client leaves, the server
  spins at full CPU.
- The client stops reading when a `recv` returns fewer bytes than it asked for.
- A server that ends after its first client, because accept is not in a loop or an exception from one client
  escapes.
- Client sockets never closed.
- No SO_REUSEADDR, so restarting the server at once fails with "address already in use".
- A client that reads until end of stream without ever telling the server it has finished sending
  (`shutdown(SHUT_WR)`), so each waits for the other. Or one that closes before it has read the echo.
- The send-everything-then-read client described above.
- The server bound to every network interface (an empty host or 0.0.0.0) when loopback was meant.

## QUESTIONS TO ASK IN THE REVIEW
Ask these about their code, one at a time, before you tell them anything you found.

1. "What does your server do when recv returns an empty bytes object, and why?"
2. "How does your client know it has received the whole reply?" (It knows the length it sent, or it reads to
   the end of the stream. A real protocol would need framing.)
3. "Run your client with 64 MB." If it hangs: "Where is each side blocked, and what is each waiting for?"
4. "Two clients connect at the same moment. What does the second one experience with your server?"

## PASS vs STRONG PASS at this level
- **Pass:** the server loops correctly on recv, uses sendall, survives a client that vanishes and serves the
  next one; the megabyte comes back intact.
- **Strong pass:** the client is also correct for a message larger than the kernel's buffers, or they can
  explain the hang once shown it, and they can say how real protocols mark the end of a message.
