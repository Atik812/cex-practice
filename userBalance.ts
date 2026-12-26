type Balance = {
    available: number;
    locked: number;
}

type UserBalance = {
    INR: Balance;
    SOL: Balance;
}
const balances = new Map<string, UserBalance>();
balances.set("atik", {
    INR: {
        available: 10000,
        locked: 0
    },
    SOL: {
        available: 20,
        locked: 0
    }
});

balances.set("rahul", {
    INR: {
        available: 5000,
        locked: 0
    },
    SOL: {
        available: 50,
        locked: 0
    }
});
function lockBalance(
    userId: string,
    asset: "INR" | "SOL",
    amount: number
) {
    const user = balances.get(userId);
    if (!user) {
        throw new Error(`User ${userId} not found`);
    }

    const balance = user[asset];
    if (amount < 0 || balance.available < amount) {
        throw new Error(`Insufficient ${asset} balance`);
    }

    balance.available -= amount;
    balance.locked += amount;
}

function unlockBalance(
    userId: string,
    asset: "INR" | "SOL",
    amount: number
) {
    const user = balances.get(userId);
    if (!user) {
        throw new Error(`User ${userId} not found`);
    }

    const balance = user[asset];
    // console.log(balance)
    if (amount < 0 || balance.locked < amount) {
        throw new Error(`Insufficient locked ${asset} balance`);
    }

    balance.locked -= amount;
    balance.available += amount;
}

function getBalance(userId: string) {
    const user = balances.get(userId);
    if (!user) {
        throw new Error(`User ${userId} not found`);
    }

    console.log(userId, user);
}

lockBalance("atik", "INR", 5000);

lockBalance("rahul", "SOL", 20);

unlockBalance("atik", "INR", 2000);

getBalance("atik");

getBalance("rahul");
