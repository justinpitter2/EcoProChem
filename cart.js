// ============================================================
// Eco Pro Chem — Cart Logic (shared across all pages)
// Uses sessionStorage so cart persists across page navigation
// ============================================================

(function () {
  'use strict';

  // ---- Storage helpers ----
  function getCart() {
    try {
      return JSON.parse(sessionStorage.getItem('epc_cart') || '[]');
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    sessionStorage.setItem('epc_cart', JSON.stringify(cart));
  }

  function getCartTotal() {
    return getCart().reduce(function (sum, item) {
      return sum + item.price * item.qty;
    }, 0);
  }

  function getCartCount() {
    return getCart().reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
  }

  // ---- Expose to window ----
  window.EPC = {
    getCart: getCart,
    saveCart: saveCart,
    getCartTotal: getCartTotal,
    getCartCount: getCartCount,

    addItem: function (id, name, size, price, qty) {
      var cart = getCart();
      var key = id + '||' + size;
      var existing = cart.find(function (i) { return i.key === key; });
      if (existing) {
        existing.qty += qty;
      } else {
        cart.push({ key: key, id: id, name: name, size: size, price: price, qty: qty });
      }
      saveCart(cart);
      window.EPC.updateNavCount();
      window.EPC.showToast(name + ' added to cart');
    },

    removeItem: function (key) {
      var cart = getCart().filter(function (i) { return i.key !== key; });
      saveCart(cart);
      window.EPC.updateNavCount();
    },

    updateQty: function (key, qty) {
      var cart = getCart();
      var item = cart.find(function (i) { return i.key === key; });
      if (item) {
        item.qty = Math.max(1, qty);
        saveCart(cart);
      }
      window.EPC.updateNavCount();
    },

    updateNavCount: function () {
      var count = getCartCount();
      var el = document.getElementById('cartCount');
      if (el) {
        el.textContent = count;
        if (count > 0) {
          el.classList.add('visible');
        } else {
          el.classList.remove('visible');
        }
      }
    },

    showToast: function (msg) {
      var existing = document.querySelector('.toast');
      if (existing) existing.remove();
      var t = document.createElement('div');
      t.className = 'toast';
      t.textContent = msg;
      document.body.appendChild(t);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          t.classList.add('show');
        });
      });
      setTimeout(function () {
        t.classList.remove('show');
        setTimeout(function () { t.remove(); }, 300);
      }, 2500);
    }
  };

  // ---- Wire up "Add to cart" buttons ----
  document.addEventListener('DOMContentLoaded', function () {
    window.EPC.updateNavCount();

    // Store page buttons
    document.querySelectorAll('[data-add-cart]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = btn.closest('[data-product]');
        if (!card) return;
        var id = card.dataset.product;
        var name = card.dataset.name;
        var select = card.querySelector('.store-card__select');
        var size = select ? select.value : 'Standard';
        var priceEl = card.querySelector('.store-card__price');
        var price = priceEl ? parseFloat(priceEl.dataset.price || priceEl.textContent.replace(/[^0-9.]/g, '')) : 0;
        var qtyInput = card.querySelector('.store-card__qty input');
        var qty = qtyInput ? parseInt(qtyInput.value, 10) : 1;

        // Update price from select
        if (select) {
          var opt = select.options[select.selectedIndex];
          if (opt && opt.dataset.price) price = parseFloat(opt.dataset.price);
        }

        window.EPC.addItem(id, name, size, price, qty);

        btn.textContent = '✓ Added';
        btn.classList.add('added');
        setTimeout(function () {
          btn.textContent = 'Add to cart';
          btn.classList.remove('added');
        }, 1500);
      });
    });

    // Qty steppers on store page
    document.querySelectorAll('.store-card__qty').forEach(function (qtyEl) {
      var input = qtyEl.querySelector('input');
      var dec = qtyEl.querySelector('[data-dec]');
      var inc = qtyEl.querySelector('[data-inc]');
      if (dec) dec.addEventListener('click', function () {
        input.value = Math.max(1, parseInt(input.value, 10) - 1);
      });
      if (inc) inc.addEventListener('click', function () {
        input.value = parseInt(input.value, 10) + 1;
      });
    });
  });
})();
