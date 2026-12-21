"""Runs scenarios against the Python classes of the encapsulation lesson and reports every state.

Reads JSON on stdin: the opening balance and a list of scenarios. Each scenario is a list of
[target, operation, amount] triples, where the target is "box" or "account" and the operation is
"write", "deposit" or "withdraw".
"""

import json
import sys

sys.path.insert(0, sys.argv[1])

from bank import BankAccount, CashBox  # noqa: E402  (the path above has to be set first)


def ledger(subject):
    return {"balance": subject.balance, "history": list(subject.history)}


def run(opening, scenario):
    box = CashBox(opening)
    account = BankAccount(opening)
    states = []
    for target, operation, amount in scenario:
        accepted = True
        if target == "box":
            if operation == "write":
                box.balance = amount
            else:
                getattr(box, operation)(amount)
        elif operation == "write":
            try:
                account.balance = amount
            except AttributeError:
                accepted = False
        else:
            accepted = getattr(account, operation)(amount)
        states.append({"accepted": accepted, "box": ledger(box), "account": ledger(account)})
    return states


task = json.load(sys.stdin)
json.dump([run(task["opening"], scenario) for scenario in task["scenarios"]], sys.stdout)
