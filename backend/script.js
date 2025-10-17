let display = document.getElementById('display');

function appendToDisplay(value) {
    // Prevent multiple decimal points in a single number
    if (value === '.' && display.value.includes('.')) {
        const lastNumber = display.value.split(/[\+\-\*\/]/).pop();
        if (lastNumber.includes('.')) {
            return;
        }
    }
    
    // Prevent operations right after another operation
    const lastChar = display.value.slice(-1);
    if (['+', '-', '*', '/'].includes(lastChar) && ['+', '-', '*', '/'].includes(value)) {
        // Replace the last operation with the new one
        display.value = display.value.slice(0, -1) + value;
        return;
    }
    
    display.value += value;
}

function clearDisplay() {
    display.value = '';
}

function backspace() {
    display.value = display.value.slice(0, -1);
}

function calculate() {
    try {
        // Replace × with * for JavaScript evaluation
        let expression = display.value.replace(/×/g, '*');
        
        // Evaluate the expression
        let result = eval(expression);
        
        // Round to avoid floating point precision issues
        result = Math.round(result * 100000000) / 100000000;
        
        display.value = result;
    } catch (error) {
        display.value = 'Error';
    }
}

// Allow Enter key to calculate
document.addEventListener('keydown', function(event) {
    if (event.key === 'Enter' || event.key === '=') {
        calculate();
    } else if (event.key === 'Escape') {
        clearDisplay();
    } else if (event.key === 'Backspace') {
        backspace();
    } else if (!isNaN(event.key) || event.key === '.' || event.key === '+' || event.key === '-' || event.key === '*' || event.key === '/') {
        appendToDisplay(event.key);
    } else if (event.key === '*') {
        appendToDisplay('×');
    }
});