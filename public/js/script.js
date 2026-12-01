// Example starter JavaScript for disabling form submissions if there are invalid fields
(() => {
    'use strict'
  
    // Fetch all the forms we want to apply custom Bootstrap validation styles to
    const forms = document.querySelectorAll('.needs-validation')
  
    // Loop over them and prevent submission
    Array.from(forms).forEach(form => {
      form.addEventListener('submit', event => {
        if (!form.checkValidity()) {
          event.preventDefault()
          event.stopPropagation()
        }
  
        form.classList.add('was-validated')
      }, false)
    })
  })();

  function openBooking() {
    document.getElementById("bookingModal").style.display = "flex";
  }
  
  function closeBooking() {
    document.getElementById("bookingModal").style.display = "none";
  }
  
  window.onclick = function(event) {
    const modal = document.getElementById("bookingModal");
    if (event.target === modal) {
      modal.style.display = "none";
    }
  };
  // GST Toggle Functionality

// GST Toggle

document.addEventListener("DOMContentLoaded", function () {

  const taxSwitch = document.getElementById("switchCheckDefault");

  if (!taxSwitch) return;

  function updatePrices() {

      const prices = document.querySelectorAll(".listing-price");
      const taxInfo = document.querySelectorAll(".tax-info");

      prices.forEach(price => {

          const originalPrice = Number(price.dataset.price);

          const finalPrice = taxSwitch.checked
              ? originalPrice * 1.18
              : originalPrice;

          price.textContent = Math.round(finalPrice).toLocaleString("en-IN");
      });

      taxInfo.forEach(info => {
          info.style.display = taxSwitch.checked ? "none" : "inline";
      });
  }

  taxSwitch.addEventListener("change", updatePrices);

  updatePrices();
});