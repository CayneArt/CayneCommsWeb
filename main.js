var sidemenu = document.getElementById('sidemenu');

function openmenu() {
    sidemenu.style.right = "0";
}
function closemenu() {
    sidemenu.style.right = "-200px";
}


function toggleInput() {
    const sendToUser = document.querySelector('input[name="email(yes)"]:checked');
    const field = document.getElementById('condition');
    if (!sendToUser || !field) return;
    field.style.display = sendToUser.value === 'sendToEmail' ? 'block' : 'none';
}

function toggleComms() {
    const commission = document.querySelector('input[name="question"]:checked');
    const field1 = document.getElementById('comms-option1');
    const field2 = document.getElementById('comms-option2');
    if (!commission || !field1 || !field2) return;
    if (commission.value === 'no') {
        field1.style.display = 'block';
    } else {
        field1.style.display = 'none';
    }
    if (commission.value === 'yes') {
        field2.style.display = 'block';
    } else {
        field2.style.display = 'none';
    }
}
    
    
const inputs = document.querySelectorAll('.image-input');
const previews = document.querySelectorAll('.image-preview');

inputs.forEach((input, index) => {
    input.addEventListener('change', function() {
        const file = this.files[0];
        if (file) {
            previews[index].src = URL.createObjectURL(file);
            previews[index].style.display = 'block';
        }
    });
});


function submitReview() {
    document.getElementById('form-view').style.display   = 'none';
    document.getElementById('success-view').style.display = 'block';
    document.getElementById('review-form').submit();
}




const prices = {
    "animeProfile-icon/head-lineart": "150.00",
    "animeProfile-icon/head-rendered": "250.00",
    "animeProfile-halfBody-lineart": "200.00",
    "animeProfile-halfBody-rendered": "300.00",
    "animeProfile-fullBody-lineart": "300.00",
    "animeProfile-fullBody-rendered": "400.00",

    "chibi-icon/head-lineart": "150.00",
    "chibi-icon/head-rendered": "250.00",
    "chibi-halfBody-lineart": "200.00",
    "chibi-halfBody-rendered": "300.00",
    "chibi-fullBody-lineart": "300.00",
    "chibi-fullBody-rendered": "400.00",

    "sticker3-icon/head-lineart": "150.00",
    "sticker3-icon/head-rendered": "250.00",
    "sticker3-halfBody-lineart": "200.00",
    "sticker3-halfBody-rendered": "300.00",
    "sticker3-fullBody-lineart": "300.00",
    "sticker3-fullBody-rendered": "400.00",

    "ocArt-icon/head-lineart": "400.00",
    "ocArt-icon/head-rendered": "560.00",
    "ocArt-halfBody-lineart": "700.00",
    "ocArt-halfBody-rendered": "860.00",
    "ocArt-fullBody-lineart": "900.00",
    "ocArt-fullBody-rendered": "1200.00",

    "charArt-icon/head-lineart": "400.00",
    "charArt-icon/head-rendered": "560.00",
    "charArt-halfBody-lineart": "700.00",
    "charArt-halfBody-rendered": "860.00",
    "charArt-fullBody-lineart": "900.00",
    "charArt-fullBody-rendered": "1200.00",
};


const vprices = {
    "2dVtuberModel-halfBody": "1500.00",
    "2dVtuberModel-fullBody": "3000.00",
}


const nameSelect = document.getElementById('name-select');
const sizeSelect = document.getElementById('size-select');
const typeSelect = document.getElementById('type-select');
const totalPrice = document.getElementById('price-display');

const vnameSelect = document.getElementById('vname-select');
const vsizeSelect = document.getElementById('vsize-select');
const vtuberPrice = document.getElementById('vprice-display');

function updatePrice() {
    const combinationKey = `${nameSelect.value}-${sizeSelect.value}-${typeSelect.value}`;
    totalPrice.textContent = prices[combinationKey] || "Unavailable";

    const vtuberCombination = `${vnameSelect.value}-${vsizeSelect.value}`;
    vtuberPrice.textContent = vprices[vtuberCombination] || "Unavailable";
}

nameSelect.addEventListener("change", updatePrice);
sizeSelect.addEventListener("change", updatePrice);
typeSelect.addEventListener("change", updatePrice);

vnameSelect.addEventListener("change", updatePrice);
vsizeSelect.addEventListener("change", updatePrice);



function initPayPalButton(buttonContainerId, formSelector, getOrderData) {
    paypal.Buttons({
        onClick: function(data, actions) {
            const form = document.querySelector(formSelector);
            const fileInputs = form.querySelectorAll('input[type="file"]');
            let totalBytes = 0;

            fileInputs.forEach(input => {
                for(let i = 0; i < input.files.length; i++) {
                    totalBytes += input.files[i].size;
                }
            });

            if (totalBytes > 5 * 1024 * 1024) {
                alert('Total uploaded files exceed the 5 MB limit. Please upload smaller images.');
                return actions.reject();
            }
            return actions.resolve();
        },

        createOrder: function(data, actions) {
            const order = getOrderData();
            return actions.order.create({
                purchase_units: [{
                    description: order.description,
                    amount: {
                        value: order.price
                    }
                }]
            });
        },

        onApprove: function(data, actions) {
            return actions.order.capture().then(function(details) {
                const form = document.querySelector(formSelector);
                const formData = new FormData(form);

                formData.append('_subject', 'New Paid Order - ' + details.id);
                formData.append('PayPal_Transaction_ID', details.id);
                formData.append('Payer_Name', details.payer.name.given_name + ' ' + details.payer.name.surname);
                formData.append('Payer_Email', details.payer.email_address);
                formData.append('Paid_Amount', details.purchase_units[0].amount.value);

                fetch('https://formsubmit.co/1ec75d178b7d8321ea59e4e36a9ca07a', {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'Accept': 'application/json'
                    }
                })
                .then(response => response.json())
                .then(result => {
                    alert('Payment completed and order details sent!');
                    form.reset();
                })
                .catch(error => {
                    console.error('FormSubmit Error:', error);
                    alert('Payment succeeded (ID: ' + details.id + '), but there was an issue sending the email notification.');
                });i
            });
        },

        onError: function(err) {
            console.error('PayPal Error:', err);
            alert('Payment could not be processed. Please try again.');
        }
    }).render(buttonContainerId);
}

initPayPalButton('#paypal-button-form1', '#comms-form1', function() {
    const opt1 = document.getElementById('name-select').value;
    const opt2 = document.getElementById('size-select').value;
    const opt3 = document.getElementById('type-select').value;

    const cleanPrice = document.getElementById('price-display').textContent;

    return {
        description: `Digital Art: ${opt1} | ${opt2} | ${opt3}`,
        price: cleanPrice
    };
});

initPayPalButton('#paypal-button-form2', '#comms-form2', function() {
    const optA = document.getElementById('vname-select').value;
    const optB = document.getElementById('vsize-select').value;

    const cleanPrice = document.getElementById('vprice-display').textContent;

    return {
        description: `VTuber: ${optA} | ${optB}`,
        price: cleanPrice
    };
});

