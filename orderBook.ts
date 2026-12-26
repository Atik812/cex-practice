type Order = {
    orderId: string;
    userId: string;
    side: "BUY" | "SELL";
    price: number;
    quantity: number;
    filled: number;
    createdAt: number;
}
type OrderBook = {
    bids: Order[];
    asks: Order[];
}
const orderBook: OrderBook = {
    bids: [],
    asks: []
}

function createOrder(userId: string,side: "BUY" | "SELL",price: number,quantity: number): Order {
    return {
        orderId: crypto.randomUUID(),
        userId,
        side,
        price,
        quantity,
        filled: 0,
        createdAt: Date.now()
    }
}

function addOrder(order: Order) {
    if(order.price<=0 || order.quantity<=0) return;
    if(order.side == "BUY"){
        orderBook.bids.push(order)
        sortBids(orderBook)
        
    } else {
        orderBook.asks.push(order)
        sortAsks(orderBook)
    }
}
function getOrderBook() {
    console.log(
        orderBook
    )
}
function sortBids(orderBook:OrderBook): Order[] {
    return orderBook.bids.sort((a,b)=>{
        if(a.price!== b.price){
            return b.price - a.price
        }
        return a.createdAt-b.createdAt;
    })
}
function sortAsks(orderBook:OrderBook): Order[]  {
    return orderBook.asks.sort((a,b)=>{
        if(a.price!==b.price){
            return a.price-b.price;
        }
        return a.createdAt - b.createdAt
    })
}
function getBestBid(orderBook: OrderBook): Order | null {
    return orderBook.bids[0] ?? null;
}

function getBestAsk(orderBook:OrderBook): Order | null {
    return orderBook.asks[0] ?? null;
}
function getSpread(orderBook: OrderBook): number | null {
    const bestBid = getBestBid(orderBook);
    const bestAsk = getBestAsk(orderBook);
    if (!bestBid || !bestAsk) return null;
    return bestAsk.price - bestBid.price;
}
type PriceLevel = [number, number];

type Depth = {
    bids: PriceLevel[];
    asks: PriceLevel[];
}
function aggregateOrders(orders: Order[]): Map<number, number> {
    const depth = new Map<number, number>();

    for (const order of orders) {
        const remainingQuantity = order.quantity - order.filled;

        if (remainingQuantity <= 0) continue;

        const previousQuantity = depth.get(order.price) ?? 0;

        depth.set(
            order.price,
            previousQuantity + remainingQuantity
        );
    }

    return depth;
}
function getDepth(orderBook: OrderBook): Depth {
    const bidMap = aggregateOrders(orderBook.bids);
    const askMap = aggregateOrders(orderBook.asks);

    const bids = [...bidMap].sort((a, b) => b[0] - a[0]);

    const asks = [...askMap].sort((a, b) => a[0] - b[0]);

    return { bids, asks };
}



addOrder(createOrder("atik", "BUY", 100, 10));

addOrder(createOrder("rahul", "BUY", 99, 15));

addOrder(createOrder("sameer", "BUY", 101, 25));

addOrder(createOrder("aman", "BUY", 100, 30));

addOrder(createOrder("amit", "SELL", 105, 20));

addOrder(createOrder("raj", "SELL", 102, 5));

addOrder(createOrder("karan", "SELL", 103, 15));

addOrder(createOrder("rohan", "SELL", 102, 10));

getOrderBook();
// console.log("OrderBook:", orderBook);
// console.log("Bids:", orderBook.bids);
// console.log("Asks:", orderBook.asks);

// console.log(getDepth(orderBook));

// console.log("Best Bid:", getBestBid(orderBook));
// console.log("Best Ask:", getBestAsk(orderBook));
// console.log("Spread:", getSpread(orderBook));
// console.log("Best Bid:", getBestBid(orderBook));

// console.log("Best Ask:", getBestAsk(orderBook));

// console.log("Spread:", getSpread());
// const onlyBuyers: OrderBook = {
//     bids: orderBook.bids,
//     asks: []
// };

// console.log(getBestBid(onlyBuyers));
// console.log(getBestAsk(onlyBuyers));
// console.log(getSpread(onlyBuyers));






type Trade = {
    tradeId: string;
    buyerId: string;
    sellerId: string;
    buyOrderId: string;
    sellOrderId: string;
    price: number;
    quantity: number;
    createdAt: number;
};

function matchBuyOrder(orderBook: OrderBook,incomingOrder: Order): Trade[] {

    const trades: Trade[] = [];

    while (
        incomingOrder.filled < incomingOrder.quantity &&
        orderBook.asks.length > 0
    ) {
        const bestAsk = orderBook.asks[0]!;

        if (incomingOrder.price < bestAsk.price) {
            break;
        }

        const remainingBuy =
            incomingOrder.quantity - incomingOrder.filled;

        const remainingSell =
            bestAsk.quantity - bestAsk.filled;

        if (remainingSell <= 0) {
            orderBook.asks.shift();
            continue;
        }

        const executedQuantity = Math.min(
            remainingBuy,
            remainingSell
        );

        incomingOrder.filled += executedQuantity;
        bestAsk.filled += executedQuantity;

        const trade: Trade = {
            tradeId: crypto.randomUUID(),
            buyerId: incomingOrder.userId,
            sellerId: bestAsk.userId,
            buyOrderId: incomingOrder.orderId,
            sellOrderId: bestAsk.orderId,
            price: bestAsk.price,
            quantity: executedQuantity,
            createdAt: Date.now()
        };

        trades.push(trade);

        if (bestAsk.filled === bestAsk.quantity) {
            orderBook.asks.shift();
        }
    }

    return trades;
}
const incomingBuy: Order = {
    orderId: crypto.randomUUID(),
    userId: "atik",
    side: "BUY",
    price: 103,
    quantity: 20,
    filled: 0,
    createdAt: Date.now()
};

// console.log("Before Matching:", getDepth(orderBook));

// const trades = matchBuyOrder(orderBook, incomingBuy);

// console.table(trades);

// console.log("Incoming Order:", incomingBuy);

// console.log("After Matching:", getDepth(orderBook));

const incomingSell: Order = {
    orderId: crypto.randomUUID(),
    userId: "virat",
    side: "SELL",
    price: 100,
    quantity: 50,
    filled: 0,
    createdAt: Date.now()
};

function matchSellOrder(orderBook: OrderBook, incomingOrder: Order): Trade[] {
    const trades: Trade[] = [];

    while (incomingOrder.filled < incomingOrder.quantity && orderBook.bids.length > 0) {
        const bestBid = orderBook.bids[0]!;

        if (incomingOrder.price > bestBid.price) {
            break;
        }

        const remainingBuy = bestBid.quantity - bestBid.filled;
        const remainingSell = incomingOrder.quantity - incomingOrder.filled;

        if (remainingBuy <= 0) {
            orderBook.bids.shift();
            continue;
        }

        const executedQuantity = Math.min(remainingBuy, remainingSell);
        incomingOrder.filled += executedQuantity;
        bestBid.filled += executedQuantity;

        const trade: Trade = {
            tradeId: crypto.randomUUID(),
            buyerId: bestBid.userId,
            sellerId: incomingOrder.userId,
            buyOrderId: bestBid.orderId,
            sellOrderId: incomingOrder.orderId,
            price: bestBid.price,
            quantity: executedQuantity,
            createdAt: Date.now()
        };

        trades.push(trade);

        if (bestBid.filled === bestBid.quantity) {
            orderBook.bids.shift();
        }
    }

    return trades;
}
// const sellTrades = matchSellOrder(
//     orderBook,
//     incomingSell
// );


// console.table(sellTrades);

// console.log("Incoming Sell:", incomingSell);

// console.log("Updated Depth:", getDepth(orderBook));


function placeOrder(orderBook: OrderBook, incomingOrder: Order): Trade[] {

    let trades: Trade[] = [];

    // Step 1: Check the incoming order side
    if (incomingOrder.side == "BUY") {
        trades = matchBuyOrder(orderBook, incomingOrder)
    } else {
        trades = matchSellOrder(orderBook, incomingOrder)
    }

    const remainingQuantity = incomingOrder.quantity - incomingOrder.filled;

    if (remainingQuantity > 0) {
        addOrder({
            ...incomingOrder,
            quantity: remainingQuantity,
            filled: 0
        })
    }
    // Step 2: Call matchBuyOrder or matchSellOrder

    // Step 3: Calculate remaining quantity

    // Step 4: If remaining quantity is greater than zero,
    //         insert the order into the order book

    // Step 5: Maintain price-time priority

    // Step 6: Return generated trades

    return trades;
}

const newOrder: Order = {
    orderId: crypto.randomUUID(),
    userId: "virat",
    side: "BUY",
    price: 102,
    quantity: 50,
    filled: 0,
    createdAt: Date.now()
};

// console.log("Before:", getDepth(orderBook));

// const result = placeOrder(orderBook, newOrder);

// console.table(result);

// console.log("Updated Order:", newOrder);

// console.log("After:", getDepth(orderBook));

type CancelResult =
    | {
        success: true;
        orderId: string;
        cancelledQuantity: number;
    }
    | {
        success: false;
        message: string;
    };

function cancelOrder(orderBook: OrderBook, orderId: string, userId: string): CancelResult {
    // Step 1: Search for the order in bids and asks
    for (const orders of [orderBook.bids, orderBook.asks]) {
        const index = orders.findIndex(order => order.orderId === orderId);

        // Step 2: Handle order not found
        if (index === -1) continue;

        const order = orders[index]!;

        // Step 3: Verify order ownership
        if (order.userId !== userId) {
            return { success: false, message: "Order does not belong to this user" };
        }

        // Step 4: Reject completely filled orders
        const cancelledQuantity = order.quantity - order.filled;
        if (cancelledQuantity <= 0) {
            return { success: false, message: "Cannot cancel a completely filled order" };
        }

        // Step 5: Remove the order using splice()
        orders.splice(index, 1);

        // Step 6: Return cancellation details
        return { success: true, orderId, cancelledQuantity };
    }

    return { success: false, message: "Order not found" };
}


const targetOrder = orderBook.bids[0]!;

console.log("Before:", getDepth(orderBook));

console.log(
    cancelOrder(
        orderBook,
        targetOrder.orderId,
        targetOrder.userId
    )
);

console.log("After:", getDepth(orderBook));

const anotherOrder = orderBook.asks[0]!;

console.log(
    cancelOrder(
        orderBook,
        anotherOrder.orderId,
        "unknown-user"
    )
);

console.log(
    cancelOrder(orderBook, "invalid-id", "atik")
);