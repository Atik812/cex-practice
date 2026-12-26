const balance = {
    available: 10000,
    locked: 0
}

function lockBalance(price: number, quantity: number): boolean {
    if (!Number.isFinite(price) || !Number.isFinite(quantity)
        || price <= 0 || quantity <= 0) {
        return false;
    }

    const requiredAmount = price * quantity;

    if (balance.available < requiredAmount) {
        return false;
    }

    balance.available -= requiredAmount;
    balance.locked += requiredAmount;

    return true;
}  

function unlockBalance(price: number, quantity: number) {
    if (price <= 0 || quantity <= 0) return;
    const releaseAmount = price * quantity;
    if (balance.locked >= releaseAmount) {
        balance.locked -= releaseAmount;
        balance.available += releaseAmount;
}
}
function getBalance() {
    console.log({
        available: balance.available,
        locked: balance.locked,
        total: balance.available + balance.locked
    });
}
getBalance();

lockBalance(100, 50);
getBalance();

lockBalance(100, 60);
getBalance();

unlockBalance(100, 20);
getBalance();