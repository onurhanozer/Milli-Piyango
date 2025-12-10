let simulationRunning = false;
let simulationInterval;
let drawCount = 0;
let moneySpent = 0;
const JACKPOT_CHANCE = 1000000; // 0 to 999,999

function formatMoney(amount) {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount);
}

function updateStats() {
    const ticketCount = parseInt(document.getElementById('ticket-count').value);
    const ticketPrice = parseInt(document.getElementById('ticket-price').value);

    // Calculate time passed (assuming 1 draw per week)
    const weeksPassed = drawCount;
    const years = Math.floor(weeksPassed / 52);
    const remainingWeeks = weeksPassed % 52;

    document.getElementById('draw-count').innerText = new Intl.NumberFormat('tr-TR').format(drawCount);
    document.getElementById('years-passed').innerText = `${years} Yıl, ${remainingWeeks} Hafta`;
    document.getElementById('money-spent').innerText = formatMoney(moneySpent);
}

function runSimulationStep() {
    const ticketCount = parseInt(document.getElementById('ticket-count').value);
    const ticketPrice = parseInt(document.getElementById('ticket-price').value);

    // Increase stats
    drawCount++;
    moneySpent += (ticketCount * ticketPrice);

    // Generate random winning number
    const winningNumber = Math.floor(Math.random() * JACKPOT_CHANCE);

    // Check if any of our tickets match
    // Optimization: Instead of generating N tickets, we can just see if the winning number is < ticketCount (if we assume we pick 0, 1, 2... N-1 unique tickets).
    // Or mathematically, the chance is just ticketCount / JACKPOT_CHANCE.
    // To be perfectly strictly "simulation", we should generate N random numbers.
    // But generating 10000 random numbers per frame in JS might be slow.
    // Let's do a probabilistic check which is faster and statistically equivalent for unique random tickets vs specific unique tickets.
    // Actually, let's try to be somewhat realistic but fast.

    let won = false;
    // We assume the user picks "ticketCount" UNIQUE tickets.
    // The winning number is one random number in the range.
    // If the winning number is in the user's set, they win.
    // Since the winning number is uniformly random, it doesn't matter *which* unique tickets the user holds.
    // It only matters *how many* unique tickets they hold.
    // So if the user buys 5 tickets, they cover 5 possibilities out of 1,000,000.
    // We can simulate this by generating a random number between 0 and 999,999.
    // If the number is < ticketCount, it's a win (representing the user holding tickets 0, 1, 2... ticketCount-1).

    // Note: This optimization assumes the user buys unique tickets every time.
    if (Math.random() * JACKPOT_CHANCE < ticketCount) {
        won = true;
    }

    updateStats();

    if (won) {
        stopSimulation();
        document.getElementById('status-message').innerText = `🎉 TEBRİKLER! ${drawCount}. çekilişte kazandınız!`;
        document.getElementById('winnings').innerText = "BÜYÜK İKRAMİYE!";
        document.getElementById('log-area').innerHTML += `<div>KAZANDIN! ${drawCount}. denemede tuttu! Harcanan: ${formatMoney(moneySpent)}</div>`;
        document.querySelector('.stat-box.success').style.backgroundColor = '#2ecc71';
        document.querySelector('.stat-box.success span').style.color = '#fff';
    } else {
        // Show occasional log for activity feel
        if (drawCount % 52 === 0) { // Every "year"
             const log = document.getElementById('log-area');
             log.innerHTML = `<div>${Math.floor(drawCount/52)}. Yıl bitti. Hala kazanamadın. Toplam harcama: ${formatMoney(moneySpent)}</div>` + log.innerHTML;
        }
    }
}

function toggleSimulation() {
    if (simulationRunning) {
        stopSimulation();
    } else {
        startSimulation();
    }
}

function startSimulation() {
    const btn = document.getElementById('start-btn');
    btn.innerText = "Durdur";
    btn.style.backgroundColor = "#e74c3c"; // Keep it red for stop

    document.getElementById('reset-btn').disabled = true;
    document.getElementById('ticket-count').disabled = true;
    document.getElementById('ticket-price').disabled = true;

    simulationRunning = true;

    document.getElementById('status-message').innerText = "Simülasyon çok hızlı çalışıyor...";

    // Run multiple steps per interval to speed it up
    simulationInterval = setInterval(() => {
        // Do 10 weeks per frame (roughly)
        for(let i=0; i<10; i++) {
            if(!simulationRunning) break;
            runSimulationStep();
        }
    }, 10);
}

function stopSimulation() {
    clearInterval(simulationInterval);
    simulationRunning = false;
    const btn = document.getElementById('start-btn');
    btn.innerText = "Devam Et";
    btn.style.backgroundColor = "#2ecc71"; // Green for continue

    document.getElementById('reset-btn').disabled = false;
}

function resetSimulation() {
    drawCount = 0;
    moneySpent = 0;
    document.getElementById('winnings').innerText = "0 TL";
    document.getElementById('log-area').innerHTML = "";
    document.getElementById('status-message').innerText = "Simülasyon bekleniyor...";
    document.getElementById('ticket-count').disabled = false;
    document.getElementById('ticket-price').disabled = false;
    document.querySelector('.stat-box.success').style.backgroundColor = '#f1f2f6';
    document.querySelector('.stat-box.success span').style.color = '#27ae60';

    updateStats();

    const btn = document.getElementById('start-btn');
    btn.innerText = "Simülasyonu Başlat";
    btn.style.backgroundColor = "#e74c3c";
}
