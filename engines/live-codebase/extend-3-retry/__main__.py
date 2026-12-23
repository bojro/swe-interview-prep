import transport
from client import fetch

if __name__ == "__main__":
    transport.reset()
    for p in ["/ok", "/flaky", "/notfound"]:
        try:
            print(p, "->", fetch(p))
        except Exception as e:
            print(p, "-> FAILED:", e)
