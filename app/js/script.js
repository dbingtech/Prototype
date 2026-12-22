// Load components
// Load header
        // The placeholder's id names the file to load (header_SS -> header_SS.html)
        const headerEl = document.querySelector('#header_SS, #header_punchout, #header_EMP, #header_B2B, #header_B2C, #header_china, #header_mex, #header');
        if (headerEl) {
        const headerFile = headerEl.id + '.html';
        fetch(headerFile)
            .then(response => response.text())
            .then(data => {
                headerEl.innerHTML = data;
                loadAsm(headerEl);  // Assisted Service Mode: employee home, or Smart Supply pages during a session

                const quickOrderBtn = document.getElementById('quick_order_btn');
                const qoDropdown = document.getElementById('qo-dropdown');

                function setQuickOrderOpen(open, returnFocus) {
                    qoDropdown.classList.toggle('active', open);
                    quickOrderBtn.setAttribute('aria-expanded', String(open));
                    if (!open && returnFocus) quickOrderBtn.focus();
                }

                quickOrderBtn.addEventListener('click', function (e) {
                    e.stopPropagation();
                    setQuickOrderOpen(!qoDropdown.classList.contains('active'), false);
                });

                document.addEventListener('click', function () {
                    if (qoDropdown.classList.contains('active')) setQuickOrderOpen(false, false);
                });

                qoDropdown.addEventListener('click', function (e) {
                    e.stopPropagation();
                });

                document.addEventListener('keydown', function (e) {
                    if (e.key === 'Escape' && qoDropdown.classList.contains('active')) {
                        setQuickOrderOpen(false, true);
                    }
                });

                const trashSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24"><path d="M0 0h24v24H0z" fill="none"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m18 9l-.84 8.398c-.127 1.273-.19 1.909-.48 2.39a2.5 2.5 0 0 1-1.075.973C15.098 21 14.46 21 13.18 21h-2.36c-1.279 0-1.918 0-2.425-.24a2.5 2.5 0 0 1-1.076-.973c-.288-.48-.352-1.116-.48-2.389L6 9m7.5 6.5v-5m-3 5v-5m-6-4h4.615m0 0l.386-2.672c.112-.486.516-.828.98-.828h3.038c.464 0 .867.342.98.828l.386 2.672m-5.77 0h5.77m0 0H19.5"/></svg>`;
                const minusSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24"><path fill="currentColor" d="M5 11h14v2H5z"/></svg>`;

                function updateMinusIcon(stepper) {
                    const n = parseInt(stepper.querySelector('.qo-qty-value').textContent);
                    const minusBtn = stepper.querySelector('.qo-qty-minus');
                    minusBtn.innerHTML = n <= 1 ? trashSvg : minusSvg;
                    minusBtn.classList.toggle('is-disabled', n <= 1);
                }

                document.querySelectorAll('.qo-qty-stepper').forEach(function (stepper) {
                    stepper.querySelector('.qo-qty-minus').addEventListener('click', function () {
                        const val = stepper.querySelector('.qo-qty-value');
                        const n = parseInt(val.textContent);
                        if (n > 1) val.textContent = n - 1;
                        updateMinusIcon(stepper);
                    });
                    stepper.querySelector('.qo-qty-plus').addEventListener('click', function () {
                        const val = stepper.querySelector('.qo-qty-value');
                        val.textContent = parseInt(val.textContent) + 1;
                        updateMinusIcon(stepper);
                    });
                    updateMinusIcon(stepper);
                });

                const user = JSON.parse(localStorage.getItem('user'));
                const signInEl = document.getElementById('sign_in');
                if (user && user.signedIn && signInEl && (headerEl.id === 'header' || headerEl.id === 'header_china' || headerEl.id === 'header_mex')) {
                    signInEl.innerHTML = '<img src="images/icons/user/Size=28, Color=White.svg" alt="" width="28" height="28">Sign In';
                    signInEl.href = '#';
                    signInEl.addEventListener('click', function (e) {
                        e.preventDefault();
                        localStorage.removeItem('user');
                        window.location.reload();
                    });
                }

                // Search: spyglass (and Enter) go to the PLP for this header's version
                // Punchout and EMP use the B2B PLP until they get their own
                const plpPage = headerEl.id === 'header' || headerEl.id === 'header_china' || headerEl.id === 'header_mex' ? 'plp.html'
                    : headerEl.id === 'header_B2C' ? 'plp_B2C.html'
                    : headerEl.id === 'header_SS' ? 'plp_SS.html' : 'plp_B2B.html';
                ['search_icon', 'sm-search-btn'].forEach(function (id) {
                    const btn = document.getElementById(id);
                    if (btn) btn.addEventListener('click', function () {
                        window.location.href = plpPage;
                    });
                });
                ['search_bar', 'sm-search-bar'].forEach(function (id) {
                    const input = document.getElementById(id);
                    if (input) input.addEventListener('keydown', function (e) {
                        if (e.key === 'Enter') window.location.href = plpPage;
                    });
                });

                // My Account modal (B2B, signed-in only; otherwise the link goes to register.html)
                const accountOverlay = document.getElementById('account_modal_overlay');
                const accountBtn = document.getElementById('my_account');
                if (accountOverlay && accountBtn && user && user.signedIn) {
                    const accountModal = accountOverlay.querySelector('.account-modal');
                    accountBtn.setAttribute('role', 'button');
                    accountBtn.setAttribute('aria-haspopup', 'menu');
                    accountBtn.setAttribute('aria-expanded', 'false');
                    accountBtn.setAttribute('aria-controls', 'account_modal_overlay');

                    function closeAccountModal(returnFocus) {
                        if (!accountOverlay.classList.contains('active')) return;
                        accountOverlay.classList.remove('active');
                        accountBtn.setAttribute('aria-expanded', 'false');
                        if (returnFocus) accountBtn.focus();
                    }

                    accountBtn.addEventListener('click', function (e) {
                        e.preventDefault();
                        e.stopPropagation();
                        if (accountOverlay.classList.contains('active')) {
                            closeAccountModal(false);
                            return;
                        }
                        const rect = this.getBoundingClientRect();
                        accountModal.style.top = rect.bottom + 8 + 'px';
                        accountModal.style.right = (window.innerWidth - rect.right) + 'px';
                        accountOverlay.classList.add('active');
                        accountBtn.setAttribute('aria-expanded', 'true');
                        accountModal.querySelector('.account-modal-item').focus();
                    });
                    accountOverlay.addEventListener('click', function (e) {
                        if (!e.target.closest('.account-modal')) closeAccountModal(false);
                    });
                    document.addEventListener('keydown', function (e) {
                        if (e.key === 'Escape') closeAccountModal(true);
                    });
                    document.getElementById('account_modal_sign_out').addEventListener('click', function () {
                        localStorage.removeItem('user');
                        window.location.href = 'index.html';
                    });
                }

                // Country / Currency modal
                const ccOverlay = document.getElementById('cc-modal-overlay');
                if (ccOverlay) {
                    const ccModal = ccOverlay.querySelector('.cc-modal');
                    document.addEventListener('click', function (e) {
                        const cc = e.target.closest('#country_currency, .js-cc-modal');
                        if (cc) {
                            const rect = cc.getBoundingClientRect();
                            ccModal.style.top = rect.bottom + 8 + 'px';
                            ccModal.style.left = rect.left + 'px';
                            ccOverlay.classList.add('active');
                        }
                    });
                    ccOverlay.addEventListener('click', function (e) {
                        if (!e.target.closest('.cc-modal')) {
                            ccOverlay.classList.remove('active');
                        }
                    });
                    // Country: Save goes to that country's home page when it has one and it isn't the current one
                    // (every other page counts as United States). The drop-down starts on the current page's country.
                    // The other countries just close for now.
                    const countryPages = { us: 'index.html', cn: 'index_china.html', mx: 'index_mex.html' };
                    const ccCountry = document.getElementById('cc-country');
                    const currentPage = window.location.pathname.split('/').pop();
                    const currentCountry = Object.keys(countryPages).find(function (code) {
                        return code !== 'us' && countryPages[code] === currentPage;
                    }) || 'us';
                    ccCountry.value = currentCountry;
                    document.getElementById('cc-save').addEventListener('click', function () {
                        ccOverlay.classList.remove('active');
                        const page = countryPages[ccCountry.value];
                        if (page && ccCountry.value !== currentCountry) window.location.href = page;
                    });
                    document.addEventListener('keydown', function (e) {
                        if (e.key === 'Escape') ccOverlay.classList.remove('active');
                    });
                }

                // Mini cart modal
                const cartOverlay = document.getElementById('cart_modal_overlay');
                if (cartOverlay) {
                    const cartModal = cartOverlay.querySelector('.cart-modal');
                    const cartBtn = document.getElementById('cart');
                    const cartClose = document.getElementById('cart_modal_close');
                    const cartTitle = document.getElementById('cart_modal_title');
                    const cartSummary = cartModal.querySelector('.cart-modal-summary');
                    const cartCount = document.getElementById('cart_modal_count');
                    const cartAdded = document.getElementById('cart_modal_added');
                    const cartItems = cartModal.querySelector('.cart-modal-items:not(#cart_modal_added)');
                    const cartTotal = document.getElementById('cart_modal_total');
                    const cartEmpty = cartModal.querySelector('.cart-modal-empty');
                    const cartFooter = cartModal.querySelector('.cart-modal-footer');
                    const lineTemplate = document.getElementById('cart_line_template').content;
                    const lineItemTemplate = lineTemplate.querySelector('.cart-line-item');
                    const dividerTemplate = lineTemplate.querySelector('.cart-divider');
                    let cartReturnFocus = cartBtn;

                    // Count badge: red circle on the cart icon's top right, hidden while the cart is empty.
                    // Wraps the icon so the badge sits on it rather than on the whole button.
                    const cartIcon = document.createElement('span');
                    cartIcon.className = 'cart-icon';
                    const cartBadge = document.createElement('span');
                    cartBadge.className = 'cart-badge';
                    cartBadge.setAttribute('aria-hidden', 'true');
                    cartBadge.hidden = true;
                    const cartSvg = cartBtn.querySelector('svg');
                    cartSvg.before(cartIcon);
                    cartIcon.append(cartSvg, cartBadge);

                    // added = true shows the Figma "Added to Cart" state (just the new line item);
                    // addedTitle replaces that heading (e.g. "Added to Requisition" on SmartSUPPLY)
                    function openCartModal(added, addedTitle) {
                        const rect = cartBtn.getBoundingClientRect();
                        cartModal.style.top = rect.bottom + 8 + 'px';
                        // Under the cart icon, kept 8px inside the left edge on narrow screens
                        // (the overlay's width leaves out the page scrollbar, which innerWidth includes)
                        const viewW = cartOverlay.clientWidth;
                        const maxRight = viewW - cartModal.offsetWidth - 8;
                        cartModal.style.right = Math.max(0, Math.min(viewW - rect.right, maxRight)) + 'px';
                        const empty = !cartItems.querySelector('.cart-line-item');
                        cartTitle.textContent = added ? addedTitle || 'Added to Cart' : 'Cart';
                        cartSummary.hidden = added || empty;
                        cartItems.hidden = added || empty;
                        cartEmpty.hidden = added || !empty;
                        cartFooter.hidden = !added && empty;  // the empty cart has no View Cart / Checkout
                        cartAdded.hidden = !added;
                        cartOverlay.classList.add('active');
                        cartBtn.setAttribute('aria-expanded', 'true');
                        cartClose.focus();
                    }

                    function closeCartModal() {
                        if (!cartOverlay.classList.contains('active')) return;
                        cartOverlay.classList.remove('active');
                        cartBtn.setAttribute('aria-expanded', 'false');
                        cartReturnFocus.focus();
                    }

                    cartBtn.addEventListener('click', function (e) {
                        e.stopPropagation();
                        cartReturnFocus = cartBtn;
                        openCartModal(false);
                    });
                    cartOverlay.addEventListener('click', function (e) {
                        if (!e.target.closest('.cart-modal')) closeCartModal();
                    });
                    cartClose.addEventListener('click', closeCartModal);
                    document.addEventListener('keydown', function (e) {
                        if (e.key === 'Escape') closeCartModal();
                    });

                    // Mini cart API for Add To Cart buttons (e.g. PLP cards).
                    // item = { key, sku, brand, name, price, image, imageAlt, addedTitle }; key defaults to sku. brand isn't shown.
                    function findLine(key) {
                        return Array.from(cartItems.querySelectorAll('.cart-line-item'))
                            .find(function (li) { return li.dataset.key === key; });
                    }

                    // The quantity shows on the line ("Qty: 3") and drives the total and the badge
                    function setLineQty(line, qty) {
                        line.dataset.qty = qty;
                        const qtyValue = line.querySelector('.cart-line-item-qty-value');
                        if (qtyValue) qtyValue.textContent = qty.toLocaleString('en-US');
                    }

                    // The cart is kept in the browser (localStorage), one cart per version (the header in use), so
                    // what's added on one page is still there on the next. Newest first, as the lines show.
                    const cartStoreKey = 'bdi_cart_' + headerEl.id;
                    function saveCart() {
                        const saved = Array.from(cartItems.querySelectorAll('.cart-line-item')).map(function (li) {
                            return Object.assign({}, li.cartItem, { qty: parseInt(li.dataset.qty, 10) });
                        });
                        try { localStorage.setItem(cartStoreKey, JSON.stringify(saved)); } catch (err) { /* storage off: per page only */ }
                    }

                    // Count = number of lines; Total = sum of qty x unit price (lines without a numeric price are skipped)
                    function updateCartCount() {
                        const lines = cartItems.querySelectorAll('.cart-line-item');
                        let total = 0;
                        let units = 0;  // badge: total quantity across lines (99+ past two digits)
                        lines.forEach(function (li) {
                            const qty = parseInt(li.dataset.qty, 10);
                            const price = parseFloat(li.querySelector('.cart-line-item-price').textContent.replace(/[^0-9.]/g, ''));
                            if (!isNaN(price)) total += price * qty;
                            units += qty;
                        });
                        cartCount.textContent = lines.length;
                        cartBadge.textContent = units > 99 ? '99+' : units;
                        cartBadge.hidden = units === 0;
                        cartBtn.setAttribute('aria-label', units ? 'Cart, ' + units.toLocaleString('en-US') + (units === 1 ? ' item' : ' items') : 'Cart');
                        cartTotal.textContent = total.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
                        saveCart();
                        document.dispatchEvent(new CustomEvent('minicart:change'));
                    }

                    // Adds 1 (or bumps an existing line) and shows the "Added to Cart" view;
                    // quiet skips the view (the PDP shows its own popup under its button)
                    window.addToMiniCart = function (item, trigger, quiet) {
                        const key = item.key || item.sku;
                        let line = findLine(key);
                        if (line) {
                            setLineQty(line, parseInt(line.dataset.qty, 10) + 1);
                        } else {
                            line = lineItemTemplate.cloneNode(true);
                            line.dataset.key = key;
                            // Details (brand, description, Mfr part no., page link, stock) and the comment are for the cart page
                            line.cartItem = {
                                key: key, sku: item.sku, name: item.name, price: item.price, image: item.image, imageAlt: item.imageAlt || '',
                                brand: item.brand || '', line: item.line || '', desc: item.desc || '', mfr: item.mfr || '',
                                url: item.url || '', stock: item.stock || '', comment: item.comment || ''
                            };
                            const img = line.querySelector('.cart-line-item-img');
                            img.src = item.image;
                            img.alt = item.imageAlt || '';
                            const name = line.querySelector('.cart-line-item-name');
                            name.textContent = item.name;
                            name.title = item.name;  // the full name when it's cut off with an ellipsis
                            line.querySelector('.cart-line-item-sku').textContent = item.sku;
                            line.querySelector('.cart-line-item-part').title = 'Part: ' + item.sku;  // the full part number when it's cut off
                            // "$26.60 / each" shows as "$26.60/ea"
                            line.querySelector('.cart-line-item-price').textContent = item.price.replace(/\s*\/\s*each$/, '/ea');
                            setLineQty(line, 1);
                            if (cartItems.firstElementChild) cartItems.prepend(dividerTemplate.cloneNode(true));
                            cartItems.prepend(line);
                        }
                        updateCartCount();
                        if (quiet) return;
                        cartAdded.replaceChildren(line.cloneNode(true));
                        cartReturnFocus = trigger || cartBtn;
                        openCartModal(true, item.addedTitle);
                    };

                    // Sets a line's quantity without opening the cart; 0 removes the line
                    window.setMiniCartQty = function (key, qty) {
                        const line = findLine(key);
                        if (!line) return;
                        if (qty > 0) {
                            setLineQty(line, qty);
                        } else {
                            const next = line.nextElementSibling;
                            const prev = line.previousElementSibling;
                            if (next && next.classList.contains('cart-divider')) next.remove();
                            else if (prev && prev.classList.contains('cart-divider')) prev.remove();
                            line.remove();
                        }
                        updateCartCount();
                    };

                    // A line's quantity (0 if it isn't in the cart), so a card's pill can match a cart from an earlier page
                    window.getMiniCartQty = function (key) {
                        const line = findLine(key);
                        return line ? parseInt(line.dataset.qty, 10) : 0;
                    };

                    // The cart's lines, newest first, as saved (cart page)
                    window.getMiniCartItems = function () {
                        return Array.from(cartItems.querySelectorAll('.cart-line-item')).map(function (li) {
                            return Object.assign({}, li.cartItem, { qty: parseInt(li.dataset.qty, 10) });
                        });
                    };
                    // The cart page's Comments field for a line
                    window.setMiniCartComment = function (key, text) {
                        const line = findLine(key);
                        if (!line) return;
                        line.cartItem.comment = text;
                        saveCart();
                    };

                    // Empties this version's cart (Clear Cart on the cart page); the saved copy goes too
                    window.clearMiniCart = function () {
                        cartItems.querySelectorAll('.cart-line-item, .cart-divider').forEach(function (el) { el.remove(); });
                        updateCartCount();
                    };

                    // Put back the saved cart (oldest first, since each new line goes on top)
                    let savedCart = [];
                    try { savedCart = JSON.parse(localStorage.getItem(cartStoreKey)) || []; } catch (err) { savedCart = []; }
                    savedCart.slice().reverse().forEach(function (item) {
                        if (!item || !item.key || !(item.qty > 0)) return;
                        window.addToMiniCart(item, null, true);
                        setLineQty(findLine(item.key), item.qty);
                    });
                    window.miniCartReady = true;
                    document.dispatchEvent(new CustomEvent('minicart:ready'));
                    if (savedCart.length) updateCartCount();

                    // View Cart: the cart page with this page's suffix (plp_B2B.html -> cart_B2B.html); pages without
                    // one (brands_*.html) go by their header. Versions with no cart page yet stay on #.
                    const cartPages = { '': 'cart.html', '_B2B': 'cart_B2B.html', '_B2C': 'cart_B2C.html' };
                    const pageSuffix = (window.location.pathname.split('/').pop().match(/(_B2B|_B2C|_SS|_EMP|_punchout|_china|_mex)\.html$/) || [])[1];
                    const cartSuffix = pageSuffix !== undefined ? pageSuffix : headerEl.id.replace(/^header/, '');
                    const viewCartLink = cartModal.querySelector('.cart-modal-view-link');
                    if (viewCartLink && cartPages[cartSuffix]) viewCartLink.href = cartPages[cartSuffix];
                }

            });
        } // end if (headerEl)

        // Load nav
        const navbarEl = document.querySelector('#navbar_SS, #navbar_punchout, #navbar_EMP, #navbar_B2B, #navbar_B2C, #navbar');
        // The side menu (All). Opening and closing look up the current menu, so they keep working when Assisted
        // Service Mode swaps the navbar (loadNavbar below)
        function openSideMenu() {
            const sideMenu = document.getElementById('sideMenu');
            if (!sideMenu) return;
            sideMenu.classList.add('active');
            document.getElementById('menuOverlay').classList.add('active');
            document.body.style.overflow = 'hidden';
        }
        function closeSideMenu() {
            const sideMenu = document.getElementById('sideMenu');
            if (!sideMenu) return;
            sideMenu.classList.remove('active');
            document.getElementById('menuOverlay').classList.remove('active');
            document.body.style.overflow = '';
        }
        // Loads a navbar file into the placeholder and wires it up: the page's own (navbar_B2B -> navbar_B2B.html),
        // or another one (ASM: navbar_SS.html while signed into a customer account)
        function loadNavbar(navbarFile) {
            return fetch(navbarFile)
            .then(response => response.text())
            .then(data => {
                closeSideMenu();
                navbarEl.innerHTML = data;
                // During an Assisted Service Mode session the Smart Supply All menu greets the customer login by first
                // name (initAsm)
                const asmSession = readAsmSession();
                const menuWelcome = document.querySelector('#sideMenu .menu-welcome');
                if (asmSession && asmSession.customer && menuWelcome && navbarFile === 'navbar_SS.html') menuWelcome.textContent = 'Welcome, ' + asmSession.customer.split(' ')[0] + '!';

                const sideMenu = document.getElementById('sideMenu');
                document.getElementById('hamburger').addEventListener('click', openSideMenu);
                document.getElementById('closeMenu').addEventListener('click', closeSideMenu);
                document.getElementById('menuOverlay').addEventListener('click', closeSideMenu);

                // Accordion sections (Products, Services, Knowledge, Material Control): the title toggles the list after it
                sideMenu.querySelectorAll('.menu-section-items').forEach(function (items) {
                    items.previousElementSibling.addEventListener('click', function () {
                        const isCollapsed = this.classList.contains('collapsed');
                        if (isCollapsed) {
                            items.style.maxHeight = '2000px';
                            this.classList.remove('collapsed');
                        } else {
                            items.style.maxHeight = '0';
                            this.classList.add('collapsed');
                        }
                    });
                });

                const productScroll = document.getElementById('product-scroll');
                const productScrollLeft = document.getElementById('product-scroll-left');
                const productScrollRight = document.getElementById('product-scroll-right');
                if (productScroll && productScrollLeft && productScrollRight) {
                    const scrollAmount = 160;
                    productScrollLeft.addEventListener('click', function () {
                        productScroll.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
                    });
                    productScrollRight.addEventListener('click', function () {
                        productScroll.scrollBy({ left: scrollAmount, behavior: 'smooth' });
                    });

                    // Left chevron only once the links have scrolled left (none at the start).
                    // If it had focus when it hides, focus moves to the right chevron instead of being lost.
                    function updateScrollLeft() {
                        const atStart = productScroll.scrollLeft <= 1;
                        if (atStart && document.activeElement === productScrollLeft) productScrollRight.focus();
                        productScrollLeft.style.display = atStart ? 'none' : '';
                    }
                    productScroll.addEventListener('scroll', updateScrollLeft, { passive: true });
                    updateScrollLeft();
                }
            });
        }
        if (navbarEl) {
            // The header's hamburger (MD and smaller) also opens the side menu. The header loads separately and
            // can arrive after this navbar, so listen on the page rather than on the button itself
            document.addEventListener('click', function (e) {
                if (e.target instanceof Element && e.target.closest('#sm-hamburger')) openSideMenu();
            });
            document.addEventListener('keydown', function (e) {
                const sideMenu = document.getElementById('sideMenu');
                if (e.key === 'Escape' && sideMenu && sideMenu.classList.contains('active')) closeSideMenu();
            });
            loadNavbar(navbarEl.id + '.html');
        } // end if (navbarEl)

        // Load footer
        fetch('footer.html')
            .then(response => response.text())
            .then(data => {
                document.getElementById('footer').innerHTML = data;
                document.getElementById('copyright').innerHTML = new Date().getFullYear();

                document.querySelectorAll('.footer-accordion-header').forEach(function (header) {
                    header.addEventListener('click', function () {
                        this.closest('.footer-accordion-group').classList.toggle('open');
                    });
                });
            });
        // Load hero
        const heroEl = document.querySelector('#hero_SS, #hero_punchout, #hero_EMP, #hero_B2B, #hero_B2C, #hero_china, #hero');
        if (heroEl) {
        const heroFile = heroEl.id + '.html';
        fetch(heroFile)
            .then(response => response.text())
            .then(data => {
                heroEl.innerHTML = data;

                const slides = document.querySelectorAll('.carousel-slide');
                const dots = document.querySelectorAll('.carousel-dot');
                let current = 0;
                let timer;

                function goTo(index) {
                    slides[current].classList.remove('active');
                    dots[current].classList.remove('active');
                    current = (index + slides.length) % slides.length;
                    slides[current].classList.add('active');
                    dots[current].classList.add('active');
                }

                function startTimer() {
                    timer = setInterval(() => goTo(current + 1), 4000);
                }

                dots.forEach((dot, i) => {
                    dot.addEventListener('click', () => {
                        clearInterval(timer);
                        goTo(i);
                        startTimer();
                    });
                });

                startTimer();
            });
        } // end if (heroEl)
        fetch('hero2.html')
            .then(response => response.text())
            .then(data => {
                document.getElementById('hero2').innerHTML = data;

                // Restart the video 10 seconds before it ends (skips the outro)
                const SKIP_END_SECONDS = 10;
                window.onYouTubeIframeAPIReady = function () {
                    const player = new YT.Player('hero2_video', {
                        events: {
                            onReady: function () {
                                setInterval(() => {
                                    const duration = player.getDuration();
                                    if (duration > SKIP_END_SECONDS && player.getCurrentTime() >= duration - SKIP_END_SECONDS) {
                                        player.seekTo(0, true);
                                    }
                                }, 250);
                            }
                        }
                    });
                };
                const ytApi = document.createElement('script');
                ytApi.src = 'https://www.youtube.com/iframe_api';
                document.head.appendChild(ytApi);
            });
        fetch('trusted_brands.html')
            .then(response => response.text())
            .then(data => document.getElementById('trusted_brands').innerHTML = data);
        // Load Buy Again / Keep Shopping For (B2B and B2C homepages).
        // data-pdp points the product links at that version's PDP (index_B2B.html: pdp_B2B.html); default pdp.html.
        // data-products overrides cards for one page, keyed by group (the section's data-group) then card title
        // (JSON, e.g. {"buy_again": {"D452;056T17F5349": {"price": "$1,479.55", "image": "images/products/D452.jpg"}}}).
        // Not used right now: both homepages show the products in group_by.html.
        // brand / title: replace the product (the key is still the original title);
        // price: replaces the amount; requestPrice: true shows "Request a Price" instead of a price;
        // image: a replaced image drops its crop modifier and uses the plain 88px square; alt: its alt text.
        const groupByEl = document.getElementById('group_by');
        if (groupByEl) {
        fetch('group_by.html')
            .then(response => response.text())
            .then(data => {
                groupByEl.innerHTML = data;
                if (groupByEl.dataset.pdp) {
                    groupByEl.querySelectorAll('.group-by-card-title').forEach(function (link) {
                        link.setAttribute('href', groupByEl.dataset.pdp);
                    });
                }
                if (groupByEl.dataset.products) {
                    const products = JSON.parse(groupByEl.dataset.products);
                    groupByEl.querySelectorAll('.group-by-card').forEach(function (card) {
                        const group = products[card.closest('.group-by-group').dataset.group] || {};
                        const product = group[card.querySelector('.group-by-card-title').textContent.trim()];
                        if (!product) return;
                        if (product.brand) card.querySelector('.group-by-brand').textContent = product.brand;
                        if (product.title) card.querySelector('.group-by-card-title').textContent = product.title;
                        if (product.price) card.querySelector('.group-by-price-amount').textContent = product.price;
                        if (product.requestPrice) {
                            // Link-style button like compare.html's (no price request page yet)
                            card.querySelector('.group-by-price').innerHTML = '<button type="button" class="group-by-request">Request a Price</button>';
                        }
                        if (product.image) {
                            const img = card.querySelector('.group-by-image');
                            img.className = 'group-by-image';
                            img.src = product.image;
                            if (product.alt) img.alt = product.alt;
                            img.width = 88;
                            img.height = 88;
                        }
                    });
                }
            });

        // Add To Cart -> quantity pill, as on the PLP cards (buildQtyPill / renderQtyPill).
        // Each card gets its own cart line (Buy Again and Keep Shopping For share an item);
        // these cards have no BDI No., so the cart's Part shows the title.
        function setGroupByQty(pill, qty) {
            const card = pill.closest('.group-by-card');
            if (window.setMiniCartQty) window.setMiniCartQty(card.dataset.cartKey, qty);
            if (qty > 0) {
                renderQtyPill(pill, qty);
            } else {
                const addBtn = card.querySelector('.group-by-add-to-cart');
                addBtn.hidden = false;
                pill.remove();
                addBtn.focus();
            }
        }

        groupByEl.addEventListener('click', function (e) {
            const addBtn = e.target.closest('.group-by-add-to-cart');
            if (addBtn && window.addToMiniCart) {
                e.stopPropagation();
                const card = addBtn.closest('.group-by-card');
                const title = card.querySelector('.group-by-card-title').textContent.trim();
                const image = card.querySelector('.group-by-image');
                if (!card.dataset.cartKey) {
                    card.dataset.cartKey = title + '#' + Array.from(groupByEl.querySelectorAll('.group-by-card')).indexOf(card);
                }
                const pill = buildQtyPill(title);
                addBtn.hidden = true;
                addBtn.after(pill);
                renderQtyPill(pill, 1);
                window.addToMiniCart(Object.assign(readCardDetails(card), {
                    key: card.dataset.cartKey,
                    sku: title,
                    brand: card.querySelector('.group-by-brand').textContent.trim(),
                    name: title,
                    price: card.querySelector('.group-by-price').textContent.trim(),
                    image: image.getAttribute('src'),
                    imageAlt: image.alt
                }), pill.querySelector('.plp-qty-input'));
                if (window.getMiniCartQty) renderQtyPill(pill, window.getMiniCartQty(card.dataset.cartKey));
                return;
            }
            const qtyBtn = e.target.closest('.plp-qty-minus, .plp-qty-plus');
            if (qtyBtn) {
                const pill = qtyBtn.closest('.plp-qty');
                const step = qtyBtn.classList.contains('plp-qty-plus') ? 1 : -1;
                setGroupByQty(pill, parseInt(pill.dataset.qty, 10) + step);
            }
        });
        groupByEl.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' && e.target.classList.contains('plp-qty-input')) e.target.blur();
        });
        groupByEl.addEventListener('change', function (e) {
            if (!e.target.classList.contains('plp-qty-input')) return;
            const pill = e.target.closest('.plp-qty');
            const typed = e.target.value.trim();
            if (!/^\d+$/.test(typed)) {
                e.target.value = pill.dataset.qty;  // not a whole number: put the old value back
                return;
            }
            setGroupByQty(pill, parseInt(typed, 10));
        });
        }
        // Load home categories
        fetch('new_home_categories.html')
            .then(response => response.text())
            .then(data => document.getElementById('new_home_categories').innerHTML = data);
        fetch('homepage_ads.html')
            .then(response => response.text())
            .then(data => document.getElementById('homepage_ads').innerHTML = data);

        // Page message ("URL Copied", "Quantity has been updated"; PDP and PLP pages): floated at the right end of the
        // breadcrumbs row, so nothing below moves. A new message replaces the last. fade: fades out over 3 seconds
        // (the quantity message) instead of showing for 4 and disappearing. The status element goes into the page
        // ahead of the first message (empty = hidden) so screen readers announce each one. Styles in _pdpcard.scss.
        let pageMsg = null;
        let pageMsgTimer;
        function preparePageMessage() {
            const breadcrumbsEl = document.getElementById('breadcrumbs');
            if (pageMsg || !breadcrumbsEl) return pageMsg;
            pageMsg = document.createElement('p');
            pageMsg.className = 'pdp-share-message';
            pageMsg.setAttribute('role', 'status');
            // Barcode Scanner, Scanned Items: just left of the prototype's Reset button (.bs-proto)
            const protoEl = breadcrumbsEl.querySelector('.bs-proto');
            if (protoEl) protoEl.prepend(pageMsg); else breadcrumbsEl.append(pageMsg);
            return pageMsg;
        }
        // ms (optional): how long the message stays (default 4 seconds, 3 with the fade)
        function showPageMessage(text, failed, fade, ms) {
            if (!pageMsg && !preparePageMessage()) return;
            clearTimeout(pageMsgTimer);
            pageMsg.classList.remove('pdp-share-message--fade');
            void pageMsg.offsetWidth;  // restarts the fade when a new message replaces one mid-fade
            pageMsg.textContent = text;
            pageMsg.classList.toggle('pdp-share-message--error', !!failed);
            pageMsg.classList.toggle('pdp-share-message--fade', !!fade);
            pageMsgTimer = setTimeout(function () { pageMsg.textContent = ''; }, ms || (fade ? 3000 : 4000));
        }

        // Quantity pill (PLP cards, PDP card, Buy Again / Keep Shopping For): replaces Add To Cart once clicked.
        // Trash at 1, minus above 1, typeable number, plus. Styles in _plp.scss (.plp-qty).
        // Product details for the cart page, read from whichever card the item was added from
        function readCardDetails(card) {
            const text = function (sel) { const el = card.querySelector(sel); return el ? el.textContent.trim() : ''; };
            let mfr = '';
            card.querySelectorAll('.plp-card-id-row, .pdp-card-id-row').forEach(function (row) {
                const dt = row.querySelector('dt');
                if (!mfr && dt && /mfr/i.test(dt.textContent)) {
                    const value = row.querySelector('.plp-card-id-link, .pdp-card-id-value') || row.querySelector('dd');
                    mfr = value.textContent.trim();
                }
            });
            const link = card.querySelector('a.plp-card-title, a.group-by-card-title');
            return {
                brand: text('.plp-card-brand, .pdp-card-brand, .group-by-brand'),
                line: text('.plp-card-name, .pdp-card-name'),
                desc: text('.plp-card-desc, .pdp-card-desc'),
                mfr: mfr,
                url: link ? link.getAttribute('href') : '',
                stock: text('.plp-card-stock--in, .plp-stock-label, .pdp-card-status-label, .pdp-card-stock')
            };
        }

        function buildQtyPill(name) {
            const pill = document.createElement('div');
            pill.className = 'plp-qty';
            pill.setAttribute('role', 'group');
            pill.setAttribute('aria-label', 'Quantity of ' + name + ' in cart');
            pill.innerHTML =
                '<button type="button" class="plp-qty-minus"><img alt="" width="24" height="24"></button>' +
                '<input type="text" class="plp-qty-input" inputmode="numeric" aria-label="Quantity">' +
                '<button type="button" class="plp-qty-plus" aria-label="Increase quantity">' +
                '<img src="images/icons/plp/qty_plus_16.svg" alt="" width="16" height="16"></button>';
            return pill;
        }

        function renderQtyPill(pill, qty) {
            pill.dataset.qty = qty;
            pill.querySelector('.plp-qty-input').value = qty;
            const minus = pill.querySelector('.plp-qty-minus');
            const img = minus.querySelector('img');
            if (qty <= 1) {
                img.src = 'images/icons/plp/qty_delete_24.svg';
                img.width = 24;
                img.height = 24;
                minus.setAttribute('aria-label', 'Remove from cart');
            } else {
                img.src = 'images/icons/plp/qty_minus_16.svg';
                img.width = 16;
                img.height = 16;
                minus.setAttribute('aria-label', 'Decrease quantity');
            }
        }

        // Copy icons (PDP card, PLP cards): after copying, the icon turns into a BDI Blue checkmark for 2 seconds
        const copiedTimers = new WeakMap();
        function showCopied(btn) {
            clearTimeout(copiedTimers.get(btn));
            btn.classList.add('is-copied');
            copiedTimers.set(btn, setTimeout(function () { btn.classList.remove('is-copied'); }, 2000));
        }

        // Product data (data/products.json): a PDP opened with ?sku=<BDI No.> (pdp_B2C.html?sku=27840313) shows that
        // product in the page's account scenario, picked by its header. A scenario only lists what differs from guest.
        // Without ?sku (or for an unknown one) the page keeps the sample product written into its partials.
        const scenarioByHeader = {
            header: 'guest', header_china: 'guest', header_mex: 'guest', header_B2C: 'b2c',
            header_B2B: 'b2b', header_SS: 'ss', header_EMP: 'emp', header_punchout: 'punchout'
        };
        const pageScenario = (headerEl && scenarioByHeader[headerEl.id]) || 'guest';
        const pageSku = new URLSearchParams(location.search).get('sku');
        const productReady = !pageSku ? Promise.resolve(null) : fetch('data/products.json')
            .then(response => response.json())
            .then(data => {
                const product = data.products.find(function (p) { return p.bdiNo === pageSku; });
                if (!product) return null;
                return Object.assign({}, product, {
                    offer: Object.assign({}, product.scenarios.guest, product.scenarios[pageScenario])
                });
            })
            .catch(function () { return null; });

        // Status next to the brand: "Available" + info icon (opens the availability modal) or B2B's green "In Stock"
        const statusMarkup = {
            available: '<span class="pdp-card-status"><button type="button" class="pdp-card-info-btn" aria-haspopup="dialog" aria-expanded="false" aria-controls="availability_modal" aria-label="Available to Order: lead time and sales offices"><span class="pdp-card-status-label">Available to Order</span><img src="images/icons/plp/info_orange_16.svg" alt="" width="16" height="16"></button></span>',
            inStock: '<a class="pdp-card-stock">In Stock <img src="images/icons/plp/checkmark_filled_16.svg" alt="" width="16" height="16"></a>'
        };
        function formatPrice(amount, spaced) {
            return (spaced ? '$ ' : '$') + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        }

        function lastCrumbLink() {
            const links = document.querySelectorAll('#breadcrumbs .breadcrumb-item:not(.breadcrumb-home) a');
            return links[links.length - 1] || null;
        }

        // Fills the loaded card (any version) and the page around it with the product; the card's wiring runs after
        function fillPdpCard(product) {
            const offer = product.offer;
            const image = pdpcardEl.querySelector('.pdp-card-image');
            image.className = 'pdp-card-image';
            image.src = product.image ? product.image.src : 'images/products/no_image.svg';
            image.alt = product.image ? product.image.alt : 'No image available';
            image.width = product.image ? product.image.width : 300;
            image.height = product.image ? product.image.height : 300;

            // Brand links to its brand page when there is one (brandUrl)
            const brand = pdpcardEl.querySelector('.pdp-card-brand');
            brand.textContent = product.brand;
            if (product.brandUrl) {
                const link = document.createElement('a');
                link.href = product.brandUrl;
                link.textContent = product.brand;
                brand.replaceChildren(link);
            }
            const status = pdpcardEl.querySelector('.pdp-card-status, .pdp-card-stock');
            if (status && statusMarkup[offer.status]) status.outerHTML = statusMarkup[offer.status];

            pdpcardEl.querySelector('.pdp-card-title').textContent = product.title;
            pdpcardEl.querySelector('.pdp-card-name').textContent = product.name;
            const desc = pdpcardEl.querySelector('.pdp-card-desc');
            if (desc) {  // the B2C card has none
                desc.textContent = product.description || '';
                desc.hidden = !product.description;
            }

            // BDI No. and Mfr Part No.; the copy buttons copy what shows
            const idRows = pdpcardEl.querySelectorAll('.pdp-card-id-row');
            [product.bdiNo, product.mfrPart].forEach(function (value, i) {
                idRows[i].querySelector('.pdp-card-id-value').textContent = value;
                idRows[i].querySelector('.pdp-card-copy').dataset.copy = value;
            });
            const p65 = pdpcardEl.querySelector('.pdp-card-p65');
            if (p65) p65.hidden = !product.prop65;

            // Cust No. (B2B, SmartSUPPLY): the account's numbers for the item; no numbers, no row
            const custValues = pdpcardEl.querySelector('.pdp-card-cust-values');
            if (custValues) {
                const custNos = offer.custNos || [];
                custValues.replaceChildren(...custNos.map(function (no, i) {
                    const value = document.createElement('span');
                    value.className = 'pdp-card-id-value';
                    value.textContent = no + (i < custNos.length - 1 ? ';' : '');
                    return value;
                }));
                custValues.closest('.pdp-card-id-row').hidden = !custNos.length;
            }

            // Availability summary (B2B card, SmartSUPPLY page): BDI stock
            document.querySelectorAll('.pdp-availability-qty').forEach(function (qty) { qty.textContent = offer.stock; });

            const amount = pdpcardEl.querySelector('.pdp-card-amount');
            amount.textContent = formatPrice(offer.price, amount.textContent.startsWith('$ '));
            pdpcardEl.querySelector('.pdp-card-unit').textContent = '/ ' + (offer.unit || 'each');
            const was = pdpcardEl.querySelector('.pdp-card-price-was');
            if (was) {
                was.hidden = !offer.was;
                if (offer.was) was.querySelector('s').textContent = formatPrice(offer.was, true) + ' / ' + (offer.unit || 'each');
            }

            // Breadcrumb: the last link (category) keeps the page's own PLP link; a current-page item gets the title
            const crumb = lastCrumbLink();
            if (crumb) {
                crumb.textContent = product.category;
                // The page's own parent levels (pdp.html: Bearings, Ball Bearings) don't fit another product
                document.querySelectorAll('#breadcrumbs .breadcrumb-item:not(.breadcrumb-home):not(.active)').forEach(function (item) {
                    if (!item.contains(crumb)) item.remove();
                });
            }
            const current = document.querySelector('#breadcrumbs .breadcrumb-item.active');
            if (current) current.textContent = product.title;
        }

        // Specifications: Category (linked like the breadcrumb) first, then the product's specs
        function fillPdpSpecs(product) {
            const specs = document.querySelector('.pdp-specs');
            if (!specs) return;
            const crumb = lastCrumbLink();
            const rows = [{ label: 'Category', value: product.category, url: crumb ? crumb.getAttribute('href') : 'plp.html' }]
                .concat(product.specs);
            specs.replaceChildren(...rows.map(function (spec) {
                const row = document.createElement('div');
                row.className = 'pdp-spec' + (spec.wide ? ' pdp-spec--wide' : '');
                const dt = document.createElement('dt');
                const dd = document.createElement('dd');
                dt.textContent = spec.label;
                if (spec.url) {
                    const link = document.createElement('a');
                    link.href = spec.url;
                    link.textContent = spec.value;
                    if (/^https?:/.test(spec.url)) {
                        link.target = '_blank';
                        link.rel = 'noopener noreferrer';
                        link.insertAdjacentHTML('beforeend', '<span class="pdp-visually-hidden"> (opens in a new tab)</span>');
                    }
                    dd.append(link);
                } else {
                    dd.textContent = spec.value;
                }
                row.append(dt, dd);
                return row;
            }));
        }

        // Load PDP card
        // The placeholder's id names the file to load (pdpcard_B2B -> pdpcard_B2B.html)
        const pdpcardEl = document.querySelector('#pdpcard_SS, #pdpcard_B2B, #pdpcard_B2C, #pdpcard');
        if (pdpcardEl) {
        Promise.all([fetch(pdpcardEl.id + '.html').then(response => response.text()), productReady])
            .then(([data, product]) => {
                pdpcardEl.innerHTML = data;
                if (product) fillPdpCard(product);

                // Signed-in cards only; the guest card's heart shows "Register for an account" instead
                const favoriteBtn = document.getElementById('pdp_favorite');
                if (favoriteBtn) favoriteBtn.addEventListener('click', function () {
                    const on = this.getAttribute('aria-pressed') !== 'true';
                    this.setAttribute('aria-pressed', String(on));
                    this.setAttribute('aria-label', on ? 'Remove from favorites' : 'Add to favorites');
                });

                // Copy: confirmation pops up as a tooltip on that row, past the copy and Prop 65 icons, for 2 seconds.
                // Each tooltip stays in the page (empty = hidden) so screen readers announce it.
                pdpcardEl.querySelectorAll('.pdp-card-copy').forEach(function (btn) {
                    const tip = document.createElement('span');
                    tip.className = 'pdp-card-copy-tip';
                    tip.setAttribute('role', 'status');
                    btn.closest('dd').append(tip);
                    let tipTimer;

                    function showTip(text) {
                        clearTimeout(tipTimer);
                        tip.textContent = text;
                        tipTimer = setTimeout(function () { tip.textContent = ''; }, 2000);
                    }
                    btn.addEventListener('click', function () {
                        navigator.clipboard.writeText(this.dataset.copy)
                            .then(() => { showTip('Copied'); showCopied(btn); })
                            .catch(() => showTip('Copy failed'));
                    });
                });

                // B2B Cust No.: clicking the numbers shows/hides "Add Cust No"; the tooltip names what the next click does
                const custToggle = pdpcardEl.querySelector('.pdp-card-cust-toggle');
                if (custToggle) {
                    const custAdd = document.getElementById(custToggle.getAttribute('aria-controls'));
                    const custTip = document.getElementById(custToggle.getAttribute('aria-describedby'));
                    custToggle.addEventListener('click', function () {
                        const show = custAdd.hidden;
                        custAdd.hidden = !show;
                        custToggle.setAttribute('aria-expanded', String(show));
                        custTip.textContent = show ? 'Hide Add Button' : 'Show Add Button';
                    });
                }

                // Prop 65 on MD and smaller (no hover there): the first tap on the icon opens the warning instead of
                // the site; with it open, tapping the warning (or the icon, or Enter) follows the link.
                // Tapping anywhere else or Escape closes it.
                const p65 = pdpcardEl.querySelector('.pdp-card-p65');
                if (p65) {
                    const p65Stacked = window.matchMedia('(max-width: 991px)');  // MD, SM, XSM
                    p65.addEventListener('click', function (e) {
                        if (!p65Stacked.matches) return;
                        if (p65.classList.contains('is-open')) {
                            p65.classList.remove('is-open');
                            return;
                        }
                        e.preventDefault();
                        p65.classList.add('is-open');
                    });
                    document.addEventListener('click', function (e) {
                        if (!p65.contains(e.target)) p65.classList.remove('is-open');
                    });
                    document.addEventListener('keydown', function (e) {
                        if (e.key === 'Escape') p65.classList.remove('is-open');
                    });
                    p65Stacked.addEventListener('change', function () { p65.classList.remove('is-open'); });
                }

                // Share: copy the page URL and confirm in the page message (showPageMessage)
                preparePageMessage();
                const showShareMessage = showPageMessage;
                const shareBtn = pdpcardEl.querySelector('.pdp-card-share');
                if (shareBtn) {
                    shareBtn.addEventListener('click', function () {
                        navigator.clipboard.writeText(window.location.href)
                            .then(() => showShareMessage('URL Copied', false))
                            .catch(() => showShareMessage('Couldn\'t copy the URL', true));
                    });
                }

                // B2B on MD and smaller: "In Stock" jumps down to the Availability summary under the card's part numbers
                // (smooth unless the user prefers reduced motion) and focuses it. It's only a link while that
                // layout shows; without an href it's plain text.
                const stockLink = pdpcardEl.querySelector('a.pdp-card-stock');
                const availabilityEl = document.getElementById('pdp_availability');
                if (stockLink && availabilityEl) {
                    const stackedLayout = window.matchMedia('(max-width: 991px)');  // MD, SM, XSM
                    function syncStockLink() {
                        if (stackedLayout.matches) stockLink.setAttribute('href', '#pdp_availability');
                        else stockLink.removeAttribute('href');
                    }
                    syncStockLink();
                    stackedLayout.addEventListener('change', syncStockLink);
                    stockLink.addEventListener('click', function (e) {
                        if (!stockLink.hasAttribute('href')) return;
                        e.preventDefault();
                        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                        availabilityEl.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
                        availabilityEl.querySelector('.pdp-availability-link').focus({ preventScroll: true });
                    });
                }

                // Image zoom: the product image opens a larger view in a native <dialog> (Escape closes, focus stays
                // inside and goes back to the image after). Clicking the large image zooms in 2x at that spot and the
                // mouse pans; clicking again zooms out. Enter/Space zoom on the center.
                const imageBtn = pdpcardEl.querySelector('.pdp-card-image-btn');
                if (imageBtn) {
                    const zoom = document.createElement('dialog');
                    zoom.className = 'pdp-zoom';
                    zoom.innerHTML =
                        '<button type="button" class="pdp-zoom-close" aria-label="Close">' +
                            '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" d="M6 6l12 12M18 6L6 18"/></svg>' +
                        '</button>' +
                        '<button type="button" class="pdp-zoom-toggle"><img class="pdp-zoom-image" alt=""></button>';
                    document.body.append(zoom);
                    const zoomToggle = zoom.querySelector('.pdp-zoom-toggle');
                    const zoomImage = zoom.querySelector('.pdp-zoom-image');

                    function setZoomed(on) {
                        zoomToggle.classList.toggle('is-zoomed', on);
                        zoomToggle.setAttribute('aria-pressed', String(on));
                        zoomToggle.setAttribute('aria-label', on ? 'Zoom out' : 'Zoom in');
                    }
                    function zoomAt(e) {
                        const r = zoomToggle.getBoundingClientRect();
                        zoomImage.style.transformOrigin =
                            ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
                    }

                    imageBtn.addEventListener('click', function () {
                        const image = imageBtn.querySelector('img');
                        zoomImage.src = image.currentSrc || image.src;
                        zoom.setAttribute('aria-label', image.alt);
                        zoomImage.style.transformOrigin = '';
                        setZoomed(false);
                        zoom.showModal();
                    });
                    zoomToggle.addEventListener('click', function (e) {
                        if (e.detail) zoomAt(e);  // mouse click: zoom on that spot (detail is 0 for Enter/Space)
                        else zoomImage.style.transformOrigin = '';
                        setZoomed(!zoomToggle.classList.contains('is-zoomed'));
                    });
                    zoomToggle.addEventListener('mousemove', function (e) {
                        if (zoomToggle.classList.contains('is-zoomed')) zoomAt(e);
                    });
                    zoom.querySelector('.pdp-zoom-close').addEventListener('click', function () { zoom.close(); });
                    // A click on the dimmed backdrop lands on the dialog itself; only close if it's outside the white box
                    zoom.addEventListener('click', function (e) {
                        if (e.target !== zoom) return;
                        const r = zoom.getBoundingClientRect();
                        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) zoom.close();
                    });
                }

                // Condensed card: pins to the top once the full card scrolls out of view (LG and larger, see _pdpcard.scss).
                // Built from the loaded card so guest and B2B stay in sync; Add To Cart passes the click to the card's button.
                const card = pdpcardEl.querySelector('.pdp-card');
                const mini = document.createElement('div');
                mini.className = 'pdp-mini';
                mini.setAttribute('role', 'region');
                mini.setAttribute('aria-label', 'Product summary');
                mini.innerHTML =
                    '<div class="pdp-mini-inner">' +
                        '<img class="pdp-mini-image" alt="" width="88" height="88">' +
                        '<div class="pdp-mini-details">' +
                            '<div class="pdp-mini-top"><p class="pdp-mini-brand"></p></div>' +
                            '<a class="pdp-mini-title" href="#"></a>' +
                            '<p class="pdp-mini-name"></p>' +
                        '</div>' +
                        '<div class="pdp-mini-buy">' +
                            '<p class="pdp-mini-price"><span class="pdp-mini-amount"></span> <span class="pdp-mini-unit"></span></p>' +
                            '<button type="button" class="btn btn--primary pdp-mini-add">Add To Cart</button>' +
                        '</div>' +
                    '</div>';
                mini.querySelector('.pdp-mini-image').src = card.querySelector('.pdp-card-image').src;
                mini.querySelector('.pdp-mini-brand').textContent = card.querySelector('.pdp-card-brand').textContent;
                mini.querySelector('.pdp-mini-title').textContent = card.querySelector('.pdp-card-title').textContent;
                mini.querySelector('.pdp-mini-name').textContent = card.querySelector('.pdp-card-name').textContent;
                mini.querySelector('.pdp-mini-amount').textContent = card.querySelector('.pdp-card-amount').textContent;
                mini.querySelector('.pdp-mini-unit').textContent = card.querySelector('.pdp-card-unit').textContent;

                // Title goes back to the full card
                mini.querySelector('.pdp-mini-title').addEventListener('click', function (e) {
                    e.preventDefault();
                    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
                });
                const cardAdd = card.querySelector('.pdp-card-add.btn--primary');
                const miniAdd = mini.querySelector('.pdp-mini-add');
                if (cardAdd) miniAdd.textContent = cardAdd.textContent;  // e.g. "Add To Requisition" on SmartSUPPLY
                document.body.append(mini);

                // Add To Cart -> quantity pill, on the card and the condensed card at once so they stay in step
                // (guest and B2B; on B2B, Buy Now stays under the pill)
                if (cardAdd) {
                    const sku = card.querySelector('.pdp-card-id-value').textContent.trim();
                    const name = card.querySelector('.pdp-card-title').textContent.trim();
                    const image = card.querySelector('.pdp-card-image');
                    let pills = [];  // [card pill, condensed pill] while the item is in the cart

                    // "Added to Cart" popup (Figma "mini cart | guest"): opens just under the quantity pill on
                    // Add To Cart, over the page (each + shows "Quantity has been updated" instead). Not blocking: a click outside closes it but
                    // still goes through, so the next + reopens it in one click. Styles in _pdpcard.scss.
                    const added = document.createElement('div');
                    added.className = 'pdp-added';
                    added.setAttribute('role', 'dialog');
                    added.setAttribute('aria-labelledby', 'pdp_added_title');
                    added.hidden = true;
                    added.innerHTML =
                        '<div class="pdp-added-header">' +
                            '<h2 class="pdp-added-title" id="pdp_added_title"></h2>' +
                            '<button type="button" class="pdp-added-close" aria-label="Close">' +
                            '<img src="images/icons/plp/close_24.svg" alt="" width="24" height="24"></button>' +
                        '</div>' +
                        '<div class="pdp-added-item">' +
                            '<img class="pdp-added-image" alt="" width="64" height="64">' +
                            '<div class="pdp-added-info">' +
                                '<a class="pdp-added-name" href="#"></a>' +
                                '<p class="pdp-added-part">Part: <span class="pdp-added-sku"></span></p>' +
                            '</div>' +
                            '<p class="pdp-added-price"><span class="pdp-added-amount"></span><b>/</b><span class="pdp-added-unit"></span></p>' +
                        '</div>';
                    added.querySelector('.pdp-added-title').textContent = cardAdd.dataset.addedTitle || 'Added to Cart';
                    added.querySelector('.pdp-added-image').src = image.getAttribute('src');
                    added.querySelector('.pdp-added-name').textContent = name;
                    added.querySelector('.pdp-added-sku').textContent = sku;
                    added.querySelector('.pdp-added-amount').textContent = card.querySelector('.pdp-card-amount').textContent.replace(/\$\s+(?=\d)/, '$').trim();
                    added.querySelector('.pdp-added-unit').textContent = card.querySelector('.pdp-card-unit').textContent.replace(/^\s*\/\s*/, '').trim();  // "/ each" -> "each"
                    document.body.append(added);
                    let addedAnchor = null;  // the pill it sits under

                    // 6px under the pill, right edges lined up (Figma), kept 8px inside the window; follows it on scroll
                    function placeAdded() {
                        const rect = addedAnchor.getBoundingClientRect();
                        const left = rect.right - added.offsetWidth;
                        added.style.top = rect.bottom + 6 + 'px';
                        added.style.left = Math.max(8, Math.min(left, window.innerWidth - added.offsetWidth - 8)) + 'px';
                    }

                    function showAdded(pill) {
                        addedAnchor = pill;
                        // Hide first so the fade-in replays when it's shown again
                        added.hidden = true;
                        void added.offsetWidth;
                        added.hidden = false;
                        placeAdded();
                    }

                    function closeAdded() {
                        added.hidden = true;
                        addedAnchor = null;
                    }


                    window.addEventListener('scroll', function () { if (addedAnchor) placeAdded(); }, { passive: true });
                    window.addEventListener('resize', function () { if (addedAnchor) placeAdded(); });
                    // Capture phase: closes before the clicked control runs, so + can reopen it
                    document.addEventListener('click', function (e) {
                        if (addedAnchor && !added.contains(e.target)) closeAdded();
                    }, true);
                    document.addEventListener('keydown', function (e) {
                        if (e.key === 'Escape' && addedAnchor) closeAdded();
                    });
                    added.querySelector('.pdp-added-close').addEventListener('click', function () {
                        const input = addedAnchor.querySelector('.plp-qty-input');
                        closeAdded();
                        input.focus();
                    });

                    // qty 0 removes the item and brings back both Add To Cart buttons;
                    // focus goes to the button in whichever card was used
                    function setPdpQty(qty, inMini) {
                        if (window.setMiniCartQty) window.setMiniCartQty(sku, qty);
                        if (qty > 0) {
                            pills.forEach(function (pill) { renderQtyPill(pill, qty); });
                        } else {
                            pills.forEach(function (pill) { pill.remove(); });
                            pills = [];
                            cardAdd.hidden = false;
                            miniAdd.hidden = false;
                            (inMini ? miniAdd : cardAdd).focus();
                        }
                    }

                    // Pills at 1 and the "Added to Cart" popup under the pill in whichever card was used,
                    // which takes focus from the hidden button. Ignored if the item is already in.
                    function addPdpToCart(inMini) {
                        if (pills.length) return;
                        pills = [cardAdd, miniAdd].map(function (btn) {
                            const pill = buildQtyPill(name);
                            btn.hidden = true;
                            btn.after(pill);
                            renderQtyPill(pill, 1);
                            return pill;
                        });
                        window.addToMiniCart(Object.assign(readCardDetails(card), {
                            url: location.pathname.split('/').pop() + location.search,
                            sku: sku,
                            brand: card.querySelector('.pdp-card-brand').textContent.trim(),
                            name: name,
                            price: card.querySelector('.pdp-card-amount').textContent.replace(/\$\s+(?=\d)/, '$').trim() + ' ' +
                                card.querySelector('.pdp-card-unit').textContent.trim(),
                            image: image.getAttribute('src'),
                            imageAlt: image.alt,
                            addedTitle: cardAdd.dataset.addedTitle
                        }), null, true);
                        if (window.getMiniCartQty) pills.forEach(function (p) { renderQtyPill(p, window.getMiniCartQty(sku)); });
                        const pill = pills[inMini ? 1 : 0];
                        pill.querySelector('.plp-qty-input').focus();
                        showAdded(pill);
                    }

                    [card, mini].forEach(function (scope) {
                        const inMini = scope === mini;
                        scope.addEventListener('click', function (e) {
                            const addBtn = e.target.closest('.pdp-card-add.btn--primary, .pdp-mini-add');
                            if (addBtn && window.addToMiniCart) {
                                e.stopPropagation();
                                addPdpToCart(inMini);
                                return;
                            }
                            const qtyBtn = e.target.closest('.plp-qty-minus, .plp-qty-plus');
                            if (qtyBtn) {
                                const pill = qtyBtn.closest('.plp-qty');
                                const plus = qtyBtn.classList.contains('plp-qty-plus');
                                setPdpQty(parseInt(pill.dataset.qty, 10) + (plus ? 1 : -1), inMini);
                                if (plus) showPageMessage('Quantity has been updated', false, true);
                            }
                        });
                        scope.addEventListener('keydown', function (e) {
                            if (e.key === 'Enter' && e.target.classList.contains('plp-qty-input')) e.target.blur();
                        });
                        scope.addEventListener('change', function (e) {
                            if (!e.target.classList.contains('plp-qty-input')) return;
                            const typed = e.target.value.trim();
                            if (!/^\d+$/.test(typed)) {
                                e.target.value = e.target.closest('.plp-qty').dataset.qty;  // not a whole number: put the old value back
                                return;
                            }
                            setPdpQty(parseInt(typed, 10), inMini);
                        });
                    });
                }

                // Visible only after the card has scrolled up past the top, not before it comes into view
                new IntersectionObserver(function (entries) {
                    const entry = entries[0];
                    mini.classList.toggle('is-visible', !entry.isIntersecting && entry.boundingClientRect.top < 0);
                }).observe(card);
            });
        } // end if (pdpcardEl)

        // PDP details (pdp.html, pdp_B2B.html, pdp_SS.html): attribute filters, compare, pagination
        const pdpDetailsEl = document.getElementById('pdp_details');
        if (pdpDetailsEl) {
            // The Availability summary goes to Inventory Details and the card's Alternatives link to Alternatives
            // (smooth unless the user prefers reduced motion), then focuses the heading so keyboard and screen
            // reader users land there too.
            // Delegated: on pdp_B2B.html these are in the card, which loads after this runs
            document.addEventListener('click', function (e) {
                const jumpLink = e.target.closest('.pdp-availability-link, .pdp-card-alt-link');
                if (!jumpLink) return;
                const hash = jumpLink.getAttribute('href');
                const section = document.querySelector(hash);
                if (!section) return;
                e.preventDefault();
                const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                section.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
                history.pushState(null, '', hash);
                const heading = section.querySelector('.pdp-section-title');
                heading.setAttribute('tabindex', '-1');
                heading.focus({ preventScroll: true });
            });

            // Specifications + Alternatives are shared by pdp.html and pdp_B2B.html;
            // data-sections picks another file (pdp_B2B.html: pdp-sections-B2B.html, pdp_SS.html: pdp-sections-SS.html)
            const pdpSectionsEl = document.getElementById('pdp_sections');
            Promise.all([fetch(pdpSectionsEl.dataset.sections || 'pdp-sections.html').then(response => response.text()), productReady])
                .then(([data, product]) => {
                    pdpSectionsEl.innerHTML = data;
                    if (product) fillPdpSpecs(product);

                    // pdp_B2B.html: Inventory Details goes between Specifications and Alternatives
                    const inventoryEl = document.getElementById('pdp_inventory');
                    if (inventoryEl) document.getElementById('pdp_alternatives').before(inventoryEl);

                    // A deep link (e.g. pdp.html#pdp_alternatives) lands before its section exists; go there once it does
                    const hashTarget = location.hash && document.getElementById(location.hash.slice(1));
                    if (hashTarget) hashTarget.scrollIntoView();

                    // pdp_B2C.html: Specifications only, no Alternatives to wire up
                    if (!document.getElementById('pdp_alternatives')) return;

                    // Select / De-select All mirrors the attribute boxes (some checked = indeterminate)
                    const altAll = document.getElementById('pdp_alt_all');
                    const altAttrs = Array.from(pdpDetailsEl.querySelectorAll('.pdp-alt-attr input'));
                    function checkedAttrCount() {
                        return altAttrs.filter(function (input) { return input.checked; }).length;
                    }
                    altAll.addEventListener('change', function () {
                        altAttrs.forEach(function (input) { input.checked = altAll.checked; });
                    });
                    altAttrs.forEach(function (input) {
                        input.addEventListener('change', function () {
                            const n = checkedAttrCount();
                            altAll.checked = n === altAttrs.length;
                            altAll.indeterminate = n > 0 && n < altAttrs.length;
                        });
                    });

                    // Prototype: there's no search behind these yet, so just confirm the action
                    const altStatus = document.getElementById('pdp_alt_status');
                    document.getElementById('pdp_alt_refresh').addEventListener('click', function () {
                        altStatus.textContent = 'Results refreshed using ' + checkedAttrCount() + ' of ' + altAttrs.length + ' attributes.';
                    });
                    // Compare Selected opens the compare page (static sample products for now) once an item is checked
                    const compareStatus = document.getElementById('pdp_compare_status');
                    document.getElementById('pdp_compare_selected').addEventListener('click', function () {
                        if (pdpDetailsEl.querySelector('.pdp-alt-table input:checked')) {
                            window.location.href = 'compare.html';
                            return;
                        }
                        compareStatus.textContent = 'Select at least one item to compare.';
                    });

                    // Pagination (visual only): current page and items per page
                    const pages = pdpDetailsEl.querySelectorAll('.pdp-page');
                    const prevPage = pdpDetailsEl.querySelector('.pdp-page-arrow[data-step="-1"]');
                    const nextPage = pdpDetailsEl.querySelector('.pdp-page-arrow[data-step="1"]');
                    let currentPage = 0;
                    function goToPage(i) {
                        pages[currentPage].removeAttribute('aria-current');
                        currentPage = i;
                        pages[currentPage].setAttribute('aria-current', 'page');
                        prevPage.disabled = i === 0;
                        nextPage.disabled = i === pages.length - 1;
                    }
                    pages.forEach(function (btn, i) {
                        btn.addEventListener('click', function () { goToPage(i); });
                    });
                    [prevPage, nextPage].forEach(function (btn) {
                        btn.addEventListener('click', function () { goToPage(currentPage + Number(this.dataset.step)); });
                    });
                    const perPageOpts = pdpDetailsEl.querySelectorAll('.pdp-per-page-opt');
                    perPageOpts.forEach(function (opt) {
                        opt.addEventListener('click', function () {
                            perPageOpts.forEach(function (o) { o.removeAttribute('aria-current'); });
                            this.setAttribute('aria-current', 'true');
                        });
                    });
                });
        } // end if (pdpDetailsEl)

        // Back to top: appears after one screen of scrolling; smooth unless the user prefers reduced motion.
        // Compare page: appears with the sticky product cards (once the table's cards scroll off the top) and stays.
        const backToTop = document.getElementById('back_to_top');
        if (backToTop) {
            const backToTopAfter = document.querySelector('.compare-table thead');
            function updateBackToTop() {
                backToTop.classList.toggle('is-visible', backToTopAfter
                    ? backToTopAfter.getBoundingClientRect().bottom < 0
                    : window.scrollY > window.innerHeight);
            }
            window.addEventListener('scroll', updateBackToTop, { passive: true });
            updateBackToTop();

            backToTop.addEventListener('click', function () {
                const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
                // Keyboard users continue from the top of the page, not the end of it
                const first = headerEl && headerEl.querySelector('a[href], button');
                if (first) first.focus({ preventScroll: true });
            });
        } // end if (backToTop)

        // Compare page (compare.html): highlight attributes whose values differ; the × removes that product's column
        const compareTable = document.querySelector('.compare-table');
        if (compareTable) {
            const compareStatusEl = document.querySelector('.compare-status');

            function markCompareDiffs() {
                compareTable.querySelectorAll('.compare-attr').forEach(function (group) {
                    const values = Array.from(group.querySelectorAll('td'), function (td) { return td.textContent.trim(); });
                    group.classList.toggle('compare-attr--diff', new Set(values).size > 1);
                });
            }
            markCompareDiffs();

            // Sticky product cards: once the cards scroll off the top, a condensed copy (Global SAP Number, MFR, price)
            // pins to the top of the screen until the end of the table. Its columns follow the table's sideways scroll.
            const compareScrollEl = document.querySelector('.compare-table-scroll');
            const compareMini = document.createElement('div');
            compareMini.className = 'compare-mini';
            compareMini.setAttribute('role', 'region');
            compareMini.setAttribute('aria-label', 'Compared products');
            compareMini.innerHTML = '<div class="compare-mini-view"><div class="compare-mini-track"></div></div>';
            document.body.append(compareMini);
            const compareMiniView = compareMini.querySelector('.compare-mini-view');
            const compareMiniTrack = compareMini.querySelector('.compare-mini-track');

            function buildCompareMini() {
                compareMiniTrack.innerHTML = '';
                compareTable.tHead.querySelectorAll('.compare-product').forEach(function (col) {
                    const cell = document.createElement('div');
                    cell.className = 'compare-mini-cell';
                    [['.compare-product-name', 'compare-mini-name'],
                     ['.compare-product-mfr', 'compare-mini-mfr'],
                     ['.compare-product-price', 'compare-mini-price']].forEach(function (pair) {
                        const part = col.querySelector(pair[0]).cloneNode(true);
                        part.className = pair[1];
                        cell.append(part);
                    });
                    compareMiniTrack.append(cell);
                });
            }
            function placeCompareMini() {
                const head = compareTable.tHead.getBoundingClientRect();
                const table = compareTable.getBoundingClientRect();
                compareMini.classList.toggle('is-visible',
                    !compareScrollEl.hidden && head.bottom < 0 && table.bottom > compareMini.offsetHeight);
                const r = compareScrollEl.getBoundingClientRect();
                compareMiniView.style.left = r.left + 'px';
                compareMiniView.style.width = compareScrollEl.clientWidth + 'px';
                compareMiniTrack.style.transform = 'translateX(' + -compareScrollEl.scrollLeft + 'px)';
            }
            buildCompareMini();
            placeCompareMini();
            window.addEventListener('scroll', placeCompareMini, { passive: true });
            window.addEventListener('resize', placeCompareMini);
            compareScrollEl.addEventListener('scroll', placeCompareMini, { passive: true });

            compareTable.addEventListener('click', function (e) {
                const removeBtn = e.target.closest('.compare-remove');
                if (!removeBtn) return;
                const col = removeBtn.closest('th');
                const i = Array.from(col.parentElement.children).indexOf(col);
                const name = col.getAttribute('abbr');
                col.remove();
                compareTable.querySelectorAll('.compare-attr').forEach(function (group) {
                    group.rows[1].cells[i].remove();
                    group.rows[0].cells[0].colSpan -= 1;
                });
                markCompareDiffs();
                buildCompareMini();
                placeCompareMini();
                compareStatusEl.textContent = 'Removed ' + name + ' from compare.';

                // Keep keyboard focus nearby: the next column's ×, else the previous one, else the empty message
                const removeBtns = compareTable.querySelectorAll('.compare-remove');
                if (removeBtns.length) {
                    removeBtns[Math.min(i, removeBtns.length - 1)].focus();
                } else {
                    document.querySelector('.compare-table-scroll').hidden = true;
                    placeCompareMini();
                    const empty = document.querySelector('.compare-empty');
                    empty.hidden = false;
                    empty.querySelector('a').focus();
                }
            });
        } // end if (compareTable)

        // B2B Filter with pills (orders_B2B.html, quotes_B2B.html), built like the Invoices filter: the panel opens
        // with what's applied; Apply sets the pills, Clear Filters removes them; Escape or a click outside closes it
        // without changes. Each pill removes its filter. Prototype switches (proto:switches, below): a hidden field
        // drops its filter and pill; shown again, it comes back with its starting value; both hidden: no Filter or
        // pills. o.prefix gives the element ids (<prefix>_filter_row, _filter_btn, _filter_panel, _pills,
        // _filter_apply, _filter_clear, _account(_field), _branch(_field)); o.labels the pill labels; o.pillClass;
        // o.onChange() runs after each change. Returns the applied filters ({account, branch}, kept up to date),
        // or {} (no filtering) when the page has no Filter.
        function setupPillFilter(o) {
            const byId = function (name) { return document.getElementById(o.prefix + '_' + name); };
            const row = byId('filter_row');
            if (!row) return {};
            const filters = Object.assign({}, o.defaults);
            const filterBtn = byId('filter_btn');
            const panel = byId('filter_panel');
            const pillList = byId('pills');
            const fields = ['account', 'branch'].map(function (key) {
                return { key: key, select: byId(key), field: byId(key + '_field'), wasHidden: false };
            });
            const optionText = function (select, value) {
                const opt = Array.from(select.options).find(function (op) { return op.value === value; });
                return opt ? opt.textContent : value;
            };
            const renderPills = function () {
                pillList.innerHTML = '';
                fields.forEach(function (f) {
                    if (!filters[f.key]) return;
                    const text = optionText(f.select, filters[f.key]);
                    const li = document.createElement('li');
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = o.pillClass;
                    btn.dataset.filter = f.key;
                    btn.setAttribute('aria-label', 'Remove filter ' + o.labels[f.key].replace(/:$/, '') + ' ' + text);
                    btn.innerHTML = '<b></b><span></span><img src="images/icons/compare/close_16.svg" alt="" width="16" height="16">';
                    btn.querySelector('b').textContent = o.labels[f.key];
                    btn.querySelector('span').textContent = text;
                    li.append(btn);
                    pillList.append(li);
                });
            };
            const setFilters = function (next) {
                Object.assign(filters, next);
                renderPills();
                o.onChange();
            };
            const openPanel = function (open) {
                panel.hidden = !open;
                filterBtn.setAttribute('aria-expanded', String(open));
                if (open) {
                    fields.forEach(function (f) { f.select.value = filters[f.key]; });
                    const first = panel.querySelector('.list-filter:not([hidden]) select');
                    if (first) first.focus();
                }
            };
            filterBtn.addEventListener('click', function () { openPanel(panel.hidden); });
            byId('filter_apply').addEventListener('click', function () {
                const next = {};
                fields.forEach(function (f) { next[f.key] = f.field.hidden ? '' : f.select.value; });
                setFilters(next);
                openPanel(false);
                filterBtn.focus();
            });
            byId('filter_clear').addEventListener('click', function () {
                setFilters({ account: '', branch: '' });
                openPanel(false);
                filterBtn.focus();
            });
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape' && !panel.hidden) { openPanel(false); filterBtn.focus(); }
            });
            document.addEventListener('click', function (e) {
                if (!panel.hidden && !row.querySelector('.invoices-filter').contains(e.target)) openPanel(false);
            });
            pillList.addEventListener('click', function (e) {
                const pill = e.target.closest('[data-filter]');
                if (!pill) return;
                const li = pill.closest('li');
                const after = li.nextElementSibling || li.previousElementSibling;
                const afterKey = after && after.querySelector('[data-filter]').dataset.filter;
                const next = {};
                next[pill.dataset.filter] = '';
                setFilters(next);
                const focusTo = afterKey && pillList.querySelector('[data-filter="' + afterKey + '"]');
                (focusTo || filterBtn).focus();
            });
            document.addEventListener('proto:switches', function () {
                const next = {};
                fields.forEach(function (f) {
                    if (f.field.hidden) next[f.key] = '';
                    else if (f.wasHidden) next[f.key] = o.defaults[f.key];
                    f.wasHidden = f.field.hidden;
                });
                row.hidden = fields.every(function (f) { return f.field.hidden; });
                if (row.hidden) openPanel(false);
                if (Object.keys(next).some(function (k) { return next[k] !== filters[k]; })) setFilters(next);
            });
            renderPills();
            return filters;
        }

        // Orders (orders_B2B.html): the table (LG+) is the source; the accordion list (MD and smaller) is built from it.
        // Search and "Show open orders only" filter both; Order # sorts both. Styles in _orders.scss.
        const ordersTable = document.getElementById('orders_table');
        if (ordersTable) {
            const ordersBody = ordersTable.tBodies[0];
            const ordersListEl = document.querySelector('#orders_list .orders-list-items');
            const detailLabels = ['Order', 'Customer PO', 'Account', 'Order Date', 'Ordered By', 'Order Total', 'Status'];
            const orderRows = Array.from(ordersBody.rows);
            const itemFor = new Map();  // table row -> list item

            orderRows.forEach(function (tr, i) {
                const cells = tr.cells;
                const online = tr.hasAttribute('data-online');
                const orderNo = cells[1].textContent.trim();
                const total = cells[6].textContent.trim();
                const bodyId = 'orders_item_' + (i + 1);

                const li = document.createElement('li');
                li.className = 'orders-item';
                const toggle = document.createElement('button');
                toggle.type = 'button';
                toggle.className = 'orders-item-toggle';
                toggle.setAttribute('aria-expanded', 'false');
                toggle.setAttribute('aria-controls', bodyId);
                toggle.setAttribute('aria-label', 'Order ' + orderNo + ', ' + total + (online ? ', online order' : ''));
                toggle.innerHTML =
                    (online ? '<img class="orders-item-icon" src="images/icons/orders/computer_24.svg" alt="" width="24" height="24">'
                            : '<span class="orders-item-icon"></span>') +
                    '<span class="orders-item-summary"><span class="orders-item-no"></span><span class="orders-item-total"></span></span>' +
                    '<span class="orders-item-online">' + (online ? 'Online Order' : '') + '</span>' +
                    '<img class="orders-item-chevron" src="images/icons/orders/chevron_24.svg" alt="" width="24" height="24">';
                toggle.querySelector('.orders-item-no').textContent = orderNo;
                toggle.querySelector('.orders-item-total').textContent = total;

                // Details: label / value rows, then Inquire (the table's button, with the 32px envelope)
                const body = document.createElement('div');
                body.className = 'orders-item-body';
                body.id = bodyId;
                body.hidden = true;
                const dl = document.createElement('dl');
                dl.className = 'orders-item-details';
                detailLabels.forEach(function (label, n) {
                    const row = document.createElement('div');
                    row.className = 'orders-detail';
                    const dt = document.createElement('dt');
                    dt.textContent = label;
                    const dd = document.createElement('dd');
                    Array.from(cells[n + 1].childNodes).forEach(function (node) { dd.append(node.cloneNode(true)); });
                    row.append(dt, dd);
                    dl.append(row);
                });
                const inquireWrap = document.createElement('div');
                inquireWrap.className = 'orders-item-inquire';
                const inquire = cells[8].querySelector('.orders-inquire').cloneNode(true);
                const envelope = inquire.querySelector('img');
                envelope.src = 'images/icons/orders/envelope_32.svg';
                envelope.width = 32;
                envelope.height = 32;
                inquireWrap.append(inquire);
                body.append(dl, inquireWrap);

                toggle.addEventListener('click', function () {
                    const open = toggle.getAttribute('aria-expanded') !== 'true';
                    toggle.setAttribute('aria-expanded', String(open));
                    body.hidden = !open;
                });
                li.append(toggle, body);
                ordersListEl.append(li);
                itemFor.set(tr, li);
            });

            // Filters: the search matches anything in the row (order, PO, account, date, ordered by, status, tracking)
            const searchInput = document.getElementById('orders_search');
            const openOnly = document.getElementById('orders_open_only');
            const emptyMsg = document.getElementById('orders_empty');
            const ordersStatus = document.getElementById('orders_status');
            function restripe() {
                let n = 0;
                Array.from(ordersBody.rows).forEach(function (tr) {
                    if (!tr.hidden) tr.classList.toggle('is-alt', n++ % 2 === 0);
                });
            }
            // B2B: Filter (setupPillFilter, above). Account narrows the rows to one account (Account #, column 3);
            // Branch is visual only (no branch column). Starts with both pills, as in Figma: Acct 0001013755 (the
            // sample account on the first order; Figma's 0001017854 isn't in the sample data) and Branch 1001.
            let orderFilters = {};
            function applyOrderFilters() {
                const q = searchInput.value.trim().toLowerCase();
                const account = orderFilters.account;
                let shown = 0;
                orderRows.forEach(function (tr) {
                    const match = (!q || tr.textContent.toLowerCase().includes(q)) &&
                        (!openOnly.checked || tr.hasAttribute('data-open')) &&
                        (!account || tr.cells[3].textContent.trim() === account);
                    tr.hidden = !match;
                    itemFor.get(tr).hidden = !match;
                    if (match) shown++;
                });
                restripe();
                emptyMsg.hidden = shown > 0;
                ordersStatus.textContent = shown + (shown === 1 ? ' order' : ' orders') + ' shown';
            }
            searchInput.addEventListener('input', applyOrderFilters);
            openOnly.addEventListener('change', applyOrderFilters);
            orderFilters = setupPillFilter({
                prefix: 'orders',
                defaults: { account: '0001013755', branch: '1001' },
                labels: { account: 'Acct:', branch: 'Branch:' },
                pillClass: 'invoices-pill',
                onChange: applyOrderFilters
            });
            if (orderFilters.account) applyOrderFilters();   // the starting filters

            // X clears the search; mousedown is cancelled so the input keeps focus
            const searchClear = document.getElementById('orders_search_clear');
            if (searchClear) {
                searchClear.addEventListener('mousedown', function (e) { e.preventDefault(); });
                searchClear.addEventListener('click', function () {
                    searchInput.value = '';
                    applyOrderFilters();
                    searchInput.focus();
                });
            }
            restripe();

            // Order #: ascending, then descending; the list follows the table's order
            const sortTh = ordersTable.querySelector('th[aria-sort]');
            document.getElementById('orders_sort').addEventListener('click', function () {
                const dir = sortTh.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
                sortTh.setAttribute('aria-sort', dir);
                const sorted = Array.from(ordersBody.rows).sort(function (a, b) {
                    const diff = Number(a.cells[1].textContent) - Number(b.cells[1].textContent);
                    return dir === 'ascending' ? diff : -diff;
                });
                sorted.forEach(function (tr) {
                    ordersBody.append(tr);
                    ordersListEl.append(itemFor.get(tr));
                });
                restripe();
            });

        } // end if (ordersTable)

        // Orders / Quotes pagination (visual only): current page and items per page
        document.querySelectorAll('.orders-pagination').forEach(function (nav) {
            const pages = nav.querySelectorAll('.pdp-page');
            const prev = nav.querySelector('.pdp-page-arrow[data-step="-1"]');
            const next = nav.querySelector('.pdp-page-arrow[data-step="1"]');
            let current = 0;
            function goToPage(i) {
                pages[current].removeAttribute('aria-current');
                current = i;
                pages[current].setAttribute('aria-current', 'page');
                prev.disabled = i === 0;
                next.disabled = i === pages.length - 1;
            }
            pages.forEach(function (btn, i) {
                btn.addEventListener('click', function () { goToPage(i); });
            });
            [prev, next].forEach(function (btn) {
                btn.addEventListener('click', function () { goToPage(current + Number(this.dataset.step)); });
            });
            const perPage = nav.querySelectorAll('.pdp-per-page-opt');
            perPage.forEach(function (opt) {
                opt.addEventListener('click', function () {
                    perPage.forEach(function (o) { o.removeAttribute('aria-current'); });
                    this.setAttribute('aria-current', 'true');
                });
            });
        });

        // Quotes (quotes_B2B.html, quotes_B2C.html): built like Orders. The table (LG+) is the source; the
        // accordion list (MD and smaller) is built from it. Search filters both, BDI Quote and Exp Date sort both.
        // B2C: each open quote has its own Add To Cart (last column; in the list, under the details), gray "Added To Cart"
        // while that quote is in the cart. B2B: an empty 20x20 checkbox instead of Add To Cart (checking any shows an
        // Add To Cart bar at the bottom of the screen; the table and list copies stay in step). Expired quotes show Requote on both (no request flow yet).
        const quotesTable = document.getElementById('quotes_table');
        if (quotesTable) {
            const quotesBody = quotesTable.tBodies[0];
            const quotesListEl = document.querySelector('#quotes_list .orders-list-items');
            const quoteRows = Array.from(quotesBody.rows);
            const quoteItemFor = new Map();  // table row -> list item
            // B2B (data-list-status): the list rows show an Open / Expired pill in place of the expiration date.
            // Expired = the row has Requote. Opened, the checkbox (with "Select") or Requote is the first row, in place
            // of BDI Quote, and there's nothing under the details.
            const quotesListStatus = document.getElementById('quotes_list').hasAttribute('data-list-status');
            // List detail rows: label and the table column it comes from
            const quoteDetails = [['BDI Quote', 0], ['Customer Ref', 1], ['Customer Contact', 2], ['Account', 3],
                ['Quote Date', 4], ['Expiration', 5], ['Quote Total', 6], ['Item Count', 7]];

            quoteRows.forEach(function (tr, i) {
                const cells = tr.cells;
                const quoteNo = cells[0].textContent.trim();
                const exp = cells[5].textContent.trim();
                const bodyId = 'quotes_item_' + (i + 1);

                const li = document.createElement('li');
                li.className = 'orders-item quotes-item';
                const row = document.createElement('div');
                row.className = 'quotes-item-row';
                const actionCell = tr.querySelector('.quotes-action-cell');  // Add To Cart or Requote
                const toggle = document.createElement('button');
                toggle.type = 'button';
                toggle.className = 'orders-item-toggle quotes-item-toggle';
                toggle.setAttribute('aria-expanded', 'false');
                toggle.setAttribute('aria-controls', bodyId);
                toggle.innerHTML = '<span class="quotes-item-exp"></span>' +
                    '<img class="orders-item-chevron" src="images/icons/orders/chevron_24.svg" alt="" width="24" height="24">';
                const expEl = toggle.querySelector('.quotes-item-exp');
                if (quotesListStatus) {
                    const expired = !!(actionCell && actionCell.querySelector('.quotes-requote'));
                    const status = expired ? 'Expired' : 'Open';
                    expEl.className = 'quotes-item-status' + (expired ? ' quotes-item-status--expired' : '');
                    expEl.textContent = status;
                    toggle.setAttribute('aria-label', 'Details for quote ' + quoteNo + ', ' + status.toLowerCase());
                } else {
                    expEl.textContent = exp;
                    toggle.setAttribute('aria-label', 'Details for quote ' + quoteNo + ', expires ' + exp);
                }
                // The quote number opens Quote Details (same link as the table); the rest of the row is the toggle
                const quoteLink = cells[0].querySelector('a').cloneNode(true);
                quoteLink.classList.add('quotes-item-no');
                row.append(quoteLink, toggle);

                const body = document.createElement('div');
                body.className = 'orders-item-body';
                body.id = bodyId;
                body.hidden = true;
                const dl = document.createElement('dl');
                dl.className = 'orders-item-details';
                // B2B: no BDI Quote row (it's the row's link); the checkbox ("Select") or Request New Quote (the table's Requote,
                // as a blue link) is the first row instead
                (quotesListStatus ? quoteDetails.slice(1) : quoteDetails).forEach(function (detail) {
                    const dRow = document.createElement('div');
                    dRow.className = 'orders-detail';
                    const dt = document.createElement('dt');
                    dt.textContent = detail[0];
                    const dd = document.createElement('dd');
                    Array.from(cells[detail[1]].childNodes).forEach(function (node) { dd.append(node.cloneNode(true)); });
                    dRow.append(dt, dd);
                    dl.append(dRow);
                });
                if (quotesListStatus && actionCell && actionCell.firstElementChild) {
                    const top = document.createElement('div');
                    top.className = 'quotes-item-top';
                    const action = actionCell.firstElementChild.cloneNode(true);
                    if (action.classList.contains('quotes-select')) {
                        const label = document.createElement('span');
                        label.textContent = 'Select';
                        action.append(label);
                    } else if (action.classList.contains('quotes-requote')) {
                        action.textContent = 'Request New Quote';
                        action.setAttribute('aria-label', 'Request a new quote for ' + quoteNo);
                    }
                    top.append(action);
                    body.append(top, dl);
                } else {
                    body.append(dl);
                    if (actionCell && actionCell.firstElementChild) {
                        const action = document.createElement('div');
                        action.className = 'quotes-item-action';
                        action.append(actionCell.firstElementChild.cloneNode(true));
                        body.append(action);
                    }
                }

                toggle.addEventListener('click', function () {
                    const open = toggle.getAttribute('aria-expanded') !== 'true';
                    toggle.setAttribute('aria-expanded', String(open));
                    body.hidden = !open;
                });
                // A click anywhere else in the row (beside the link and the button) toggles too
                row.addEventListener('click', function (e) {
                    if (!e.target.closest('a, button')) toggle.click();
                });
                li.append(row, body);
                quotesListEl.append(li);
                quoteItemFor.set(tr, li);
            });

            // Collapse All / Expand All (list)
            function setAllQuotes(open) {
                quotesListEl.querySelectorAll('.quotes-item-toggle').forEach(function (t) {
                    t.setAttribute('aria-expanded', String(open));
                    document.getElementById(t.getAttribute('aria-controls')).hidden = !open;
                });
            }
            document.getElementById('quotes_collapse_all').addEventListener('click', function () { setAllQuotes(false); });
            document.getElementById('quotes_expand_all').addEventListener('click', function () { setAllQuotes(true); });

            // Search: matches anything in the row
            const quotesSearch = document.getElementById('quotes_search');
            const quotesEmpty = document.getElementById('quotes_empty');
            const quotesStatus = document.getElementById('quotes_status');
            function restripeQuotes() {
                let n = 0;
                Array.from(quotesBody.rows).forEach(function (tr) {
                    if (!tr.hidden) tr.classList.toggle('is-alt', n++ % 2 === 0);
                });
            }
            // B2B: Filter (setupPillFilter, above). Account narrows the rows to one account (column 4), on top of the
            // search; Branch is visual only (no branch column). Starts with both pills, as in Figma: Account 0001013775
            // (the sample account with the most quotes; Figma's 1001018965 isn't in the sample data) and Branch 1001.
            let quoteFilters = {};
            function applyQuoteSearch(silent) {   // silent: on page load, no status message
                const q = quotesSearch.value.trim().toLowerCase();
                const account = quoteFilters.account;
                let shown = 0;
                quoteRows.forEach(function (tr) {
                    const match = (!q || tr.textContent.toLowerCase().includes(q)) &&
                        (!account || tr.cells[3].textContent.trim() === account);
                    tr.hidden = !match;
                    quoteItemFor.get(tr).hidden = !match;
                    if (match) shown++;
                });
                restripeQuotes();
                quotesEmpty.hidden = shown > 0;
                if (silent !== true) quotesStatus.textContent = shown + (shown === 1 ? ' quote' : ' quotes') + ' shown';
            }
            quotesSearch.addEventListener('input', applyQuoteSearch);
            quoteFilters = setupPillFilter({
                prefix: 'quotes',
                defaults: { account: '0001013775', branch: '1001' },
                labels: { account: 'Account', branch: 'Branch' },
                pillClass: 'invoices-pill quotes-pill',
                onChange: applyQuoteSearch
            });
            if (quoteFilters.account) applyQuoteSearch(true);   // the starting filters

            const quotesClear = document.getElementById('quotes_search_clear');
            quotesClear.addEventListener('mousedown', function (e) { e.preventDefault(); });
            quotesClear.addEventListener('click', function () {
                quotesSearch.value = '';
                applyQuoteSearch();
                quotesSearch.focus();
            });
            restripeQuotes();

            // BDI Quote / Exp Date: ascending, then descending; sorting by one clears the other
            function quoteSortValue(tr, key) {
                if (key === 'quote') return Number(tr.cells[0].textContent);
                const d = tr.cells[5].textContent.trim().split('/');  // MM/DD/YYYY
                return Number(d[2] + d[0] + d[1]);
            }
            quotesTable.querySelectorAll('.orders-sort').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const th = btn.closest('th');
                    const dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
                    quotesTable.querySelectorAll('th[aria-sort]').forEach(function (other) { other.setAttribute('aria-sort', 'none'); });
                    th.setAttribute('aria-sort', dir);
                    const sorted = Array.from(quotesBody.rows).sort(function (a, b) {
                        const diff = quoteSortValue(a, btn.dataset.sort) - quoteSortValue(b, btn.dataset.sort);
                        return dir === 'ascending' ? diff : -diff;
                    });
                    sorted.forEach(function (tr) {
                        quotesBody.append(tr);
                        quotesListEl.append(quoteItemFor.get(tr));
                    });
                    restripeQuotes();
                });
            });

            // A quote becomes one cart line (its total)
            function addQuoteToCart(tr, trigger) {
                const quoteNo = tr.cells[0].textContent.trim();
                window.addToMiniCart({
                    key: 'quote_' + quoteNo,
                    sku: 'Quote ' + quoteNo,
                    name: 'Quote ' + quoteNo,
                    price: tr.cells[6].textContent.trim(),
                    image: 'images/BDI_Logo.png',
                    imageAlt: ''
                }, trigger, true);
            }

            // Add To Cart (table and list): that quote goes in the cart, then the cart opens. Its buttons turn
            // gray "Added To Cart" while the quote is in the cart (also when the page opens with it already there).
            const quotesEl = document.getElementById('quotes');
            // B2B checkboxes: checking one in the table also checks its copy in the list, and the other way round.
            // While any is checked, the Add To Cart bar shows at the bottom of the screen with the count.
            const quotesCartBar = document.getElementById('quotes_cart_bar');
            const checkedQuoteRows = function () {
                return quoteRows.filter(function (tr) {
                    const box = tr.querySelector('.quotes-select input');
                    return box && box.checked;
                });
            };
            const syncQuotesCartBar = function () {
                if (!quotesCartBar) return;
                const count = checkedQuoteRows().length;
                quotesCartBar.hidden = count === 0;
                document.getElementById('quotes_cart_count').textContent = count + (count === 1 ? ' quote' : ' quotes') + ' selected';
            };
            quotesEl.addEventListener('change', function (e) {
                const box = e.target.closest('.quotes-select input');
                if (!box) return;
                quotesEl.querySelectorAll('.quotes-select input[data-quote="' + box.dataset.quote + '"]').forEach(function (other) {
                    other.checked = box.checked;
                });
                syncQuotesCartBar();
            });
            // Add To Cart: each checked quote becomes a cart line, the boxes clear, and the cart opens
            if (quotesCartBar) {
                document.getElementById('quotes_cart_add').addEventListener('click', function () {
                    if (!window.addToMiniCart) return;
                    const btn = this;
                    checkedQuoteRows().forEach(function (tr) { addQuoteToCart(tr, btn); });
                    quotesEl.querySelectorAll('.quotes-select input').forEach(function (box) { box.checked = false; });
                    syncQuotesCartBar();
                    document.getElementById('cart').click();
                });
            }
            if (quotesEl.querySelector('.quotes-add')) {
                const rowForQuote = function (quoteNo) {
                    return quoteRows.find(function (tr) { return tr.cells[0].textContent.trim() === quoteNo; });
                };
                const syncQuotesAdded = function () {
                    quotesEl.querySelectorAll('.quotes-add').forEach(function (btn) {
                        const quoteNo = btn.dataset.quote;
                        const added = !!window.getMiniCartQty && window.getMiniCartQty('quote_' + quoteNo) > 0;
                        btn.disabled = added;
                        btn.textContent = added ? 'Added To Cart' : 'Add To Cart';
                        btn.setAttribute('aria-label', added ? 'Quote ' + quoteNo + ' added to cart' : 'Add quote ' + quoteNo + ' to cart');
                    });
                };
                quotesEl.addEventListener('click', function (e) {
                    const btn = e.target.closest('.quotes-add');
                    if (!btn || btn.disabled || !window.addToMiniCart) return;
                    e.stopPropagation();
                    addQuoteToCart(rowForQuote(btn.dataset.quote), btn);
                    document.getElementById('cart').click();
                });
                document.addEventListener('minicart:change', syncQuotesAdded);
                if (window.miniCartReady) syncQuotesAdded();
                else document.addEventListener('minicart:ready', syncQuotesAdded, { once: true });
            }
        } // end if (quotesTable)

        // Invoices (invoices_B2B.html), Figma "invoices | B2B". The table (LG+) is the source; the accordion list (MD
        // and smaller) is built from it. Search matches the column picked in the search-by menu (Invoice No, BDI
        // Order, Customer PO). Filter opens Time / Status / Account; Apply shows them as pills (each pill removes its
        // filter), Clear Filters and Reset Filters go back to the defaults (Time: 180 days). "Time" counts back from
        // the table's data-as-of date, so the sample dates keep working. BDI Invoice and Status sort both views.
        // Nothing left: "No Invoices Found" and no pagination. Full Statement: the print dialog for now.
        const invoicesTable = document.getElementById('invoices_table');
        if (invoicesTable) {
            const invBody = invoicesTable.tBodies[0];
            const invRows = Array.from(invBody.rows);
            const invListEl = document.querySelector('#invoices_list .orders-list-items');
            const invItemFor = new Map();  // table row -> list item
            const invStatus = document.getElementById('invoices_status');
            const parseUsDate = function (text) {  // MM/DD/YYYY
                const d = text.trim().split('/');
                return new Date(Number(d[2]), Number(d[0]) - 1, Number(d[1]));
            };
            const asOf = parseUsDate(invoicesTable.dataset.asOf);

            // List: one row per invoice (number and status), its details below when open
            const invDetails = [['BDI Invoice', 0], ['Account', 2], ['BDI Order', 3], ['Customer PO', 1],
                ['Invoice Date', 4], ['Invoice Total', 5], ['Status', 6], ['Due Date', 7]];
            invRows.forEach(function (tr, i) {
                const cells = tr.cells;
                const invNo = cells[0].textContent.trim();
                const status = cells[6].textContent.trim();
                const bodyId = 'invoices_item_' + (i + 1);
                const li = document.createElement('li');
                li.className = 'orders-item invoices-item' + (tr.classList.contains('is-past-due') ? ' is-past-due' : '');
                const toggle = document.createElement('button');
                toggle.type = 'button';
                toggle.className = 'orders-item-toggle';
                toggle.setAttribute('aria-expanded', 'false');
                toggle.setAttribute('aria-controls', bodyId);
                toggle.setAttribute('aria-label', 'Invoice ' + invNo + ', ' + status);
                toggle.innerHTML = '<span class="orders-item-summary"><span class="invoices-item-no"></span><span class="invoices-item-status"></span></span>' +
                    '<img class="orders-item-chevron" src="images/icons/orders/chevron_24.svg" alt="" width="24" height="24">';
                toggle.querySelector('.invoices-item-no').textContent = invNo;
                toggle.querySelector('.invoices-item-status').textContent = status;
                const body = document.createElement('div');
                body.className = 'orders-item-body';
                body.id = bodyId;
                body.hidden = true;
                const dl = document.createElement('dl');
                dl.className = 'orders-item-details';
                invDetails.forEach(function (detail) {
                    const row = document.createElement('div');
                    row.className = 'orders-detail';
                    const dt = document.createElement('dt');
                    dt.textContent = detail[0];
                    const dd = document.createElement('dd');
                    if (detail[1] === 0) {
                        const no = document.createElement('span');
                        no.className = 'invoices-item-no';
                        no.textContent = invNo;
                        dd.append(no);
                    } else {
                        dd.textContent = cells[detail[1]].textContent.trim();
                    }
                    row.append(dt, dd);
                    dl.append(row);
                });
                body.append(dl);
                toggle.addEventListener('click', function () {
                    const open = toggle.getAttribute('aria-expanded') !== 'true';
                    toggle.setAttribute('aria-expanded', String(open));
                    body.hidden = !open;
                });
                li.append(toggle, body);
                invListEl.append(li);
                invItemFor.set(tr, li);
            });
            const setAllInvoices = function (open) {
                invListEl.querySelectorAll('.orders-item-toggle').forEach(function (t) {
                    t.setAttribute('aria-expanded', String(open));
                    document.getElementById(t.getAttribute('aria-controls')).hidden = !open;
                });
            };
            document.getElementById('invoices_collapse_all').addEventListener('click', function () { setAllInvoices(false); });
            document.getElementById('invoices_expand_all').addEventListener('click', function () { setAllInvoices(true); });

            // Filters: what's applied (the pills). Defaults: the last 180 days, every status, every account.
            const invDefaults = { time: '180', status: 'all', account: '' };
            const invFilters = Object.assign({}, invDefaults);
            const timeSel = document.getElementById('invoices_filter_time');
            const statusSel = document.getElementById('invoices_filter_status');
            const accountInput = document.getElementById('invoices_filter_account');
            const accountField = document.getElementById('invoices_account_field');
            const invSearch = document.getElementById('invoices_search');
            let searchCol = 0;

            const restripeInvoices = function () {
                let n = 0;
                Array.from(invBody.rows).forEach(function (tr) {
                    if (!tr.hidden) tr.classList.toggle('is-alt', n++ % 2 === 0);
                });
            };
            const applyInvoices = function () {
                const q = invSearch.value.trim().toLowerCase();
                const since = invFilters.time === 'all' ? null : new Date(asOf.getFullYear(), asOf.getMonth(), asOf.getDate() - Number(invFilters.time));
                let shown = 0;
                invRows.forEach(function (tr) {
                    const c = tr.cells;
                    const match = (!q || c[searchCol].textContent.toLowerCase().includes(q)) &&
                        (!since || parseUsDate(c[4].textContent) >= since) &&
                        (invFilters.status === 'all' || c[6].textContent.trim() === invFilters.status) &&
                        (!invFilters.account || c[2].textContent.trim() === invFilters.account);
                    tr.hidden = !match;
                    invItemFor.get(tr).hidden = !match;
                    if (match) shown++;
                });
                restripeInvoices();
                document.getElementById('invoices_table_empty').hidden = shown > 0;
                document.getElementById('invoices_list_empty').hidden = shown > 0;
                document.getElementById('invoices_pagination').hidden = shown === 0;
                invStatus.textContent = shown ? shown + (shown === 1 ? ' invoice' : ' invoices') + ' shown' : 'No invoices found';
            };

            // Pills: Time and Status show their option's text, Account its number; Reset Filters only with a pill
            const pillList = document.getElementById('invoices_pills');
            const resetBtn = document.getElementById('invoices_reset');
            const optionText = function (select, value) {
                const opt = Array.from(select.options).find(function (o) { return o.value === value; });
                return opt ? opt.textContent : value;
            };
            const renderPills = function () {
                pillList.innerHTML = '';
                const pills = [];
                if (invFilters.time !== 'all') pills.push(['time', 'Time:', optionText(timeSel, invFilters.time)]);
                if (invFilters.status !== 'all') pills.push(['status', 'Status:', invFilters.status]);
                if (invFilters.account) pills.push(['account', 'Acct:', invFilters.account]);
                pills.forEach(function (pill) {
                    const li = document.createElement('li');
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'invoices-pill';
                    btn.dataset.filter = pill[0];
                    btn.setAttribute('aria-label', 'Remove filter ' + pill[1] + ' ' + pill[2]);
                    btn.innerHTML = '<b></b><span></span><img src="images/icons/compare/close_16.svg" alt="" width="16" height="16">';
                    btn.querySelector('b').textContent = pill[1];
                    btn.querySelector('span').textContent = pill[2];
                    li.append(btn);
                    pillList.append(li);
                });
                resetBtn.hidden = pills.length === 0;
            };
            const setFilters = function (next) {
                Object.assign(invFilters, next);
                renderPills();
                applyInvoices();
            };
            pillList.addEventListener('click', function (e) {
                const pill = e.target.closest('.invoices-pill');
                if (!pill) return;
                const key = pill.dataset.filter;
                const next = {};
                next[key] = key === 'account' ? '' : 'all';
                const li = pill.closest('li');
                const after = li.nextElementSibling || li.previousElementSibling;
                setFilters(next);
                const focusTo = after && pillList.querySelector('[data-filter="' + after.querySelector('.invoices-pill').dataset.filter + '"]');
                (focusTo || filterBtn).focus();
            });
            resetBtn.addEventListener('click', function () {
                setFilters(invDefaults);
                filterBtn.focus();
            });

            // Filter panel: opens with what's applied; Apply or Clear Filters closes it; Escape or a click outside
            // closes it without changes
            const filterBtn = document.getElementById('invoices_filter_btn');
            const filterPanel = document.getElementById('invoices_filter_panel');
            const openFilter = function (open) {
                filterPanel.hidden = !open;
                filterBtn.setAttribute('aria-expanded', String(open));
                if (open) {
                    timeSel.value = invFilters.time;
                    statusSel.value = invFilters.status;
                    accountInput.value = invFilters.account;
                    timeSel.focus();
                }
            };
            filterBtn.addEventListener('click', function () { openFilter(filterPanel.hidden); });
            document.getElementById('invoices_filter_apply').addEventListener('click', function () {
                setFilters({ time: timeSel.value, status: statusSel.value, account: accountField.hidden ? '' : accountInput.value.trim() });
                openFilter(false);
                filterBtn.focus();
            });
            document.getElementById('invoices_filter_clear').addEventListener('click', function () {
                setFilters(invDefaults);
                openFilter(false);
                filterBtn.focus();
            });
            accountInput.addEventListener('keydown', function (e) {
                if (e.key === 'Enter') document.getElementById('invoices_filter_apply').click();
            });
            // The prototype's Account switch hid the field (it clears it): drop the account filter too
            accountInput.addEventListener('change', function () {
                if (accountField.hidden && invFilters.account) setFilters({ account: '' });
            });

            // Search by: the menu picks the column and the placeholder
            const searchByBtn = document.getElementById('invoices_search_by');
            const searchByMenu = document.getElementById('invoices_search_by_menu');
            const openSearchBy = function (open) {
                searchByMenu.hidden = !open;
                searchByBtn.setAttribute('aria-expanded', String(open));
                if (open) searchByMenu.querySelector('[aria-checked="true"]').focus();
            };
            searchByBtn.addEventListener('click', function () { openSearchBy(searchByMenu.hidden); });
            searchByMenu.addEventListener('click', function (e) {
                const opt = e.target.closest('.invoices-search-by-option');
                if (!opt) return;
                searchByMenu.querySelectorAll('.invoices-search-by-option').forEach(function (o) {
                    o.setAttribute('aria-checked', String(o === opt));
                });
                searchCol = Number(opt.dataset.col);
                invSearch.placeholder = 'Search By ' + opt.dataset.label;
                invSearch.setAttribute('aria-label', 'Search by ' + opt.dataset.label.replace(/\.$/, ''));
                searchByBtn.setAttribute('aria-label', 'Search by: ' + opt.textContent);
                openSearchBy(false);
                applyInvoices();
                invSearch.focus();
            });
            searchByMenu.addEventListener('keydown', function (e) {
                if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
                e.preventDefault();
                const opts = Array.from(searchByMenu.querySelectorAll('.invoices-search-by-option'));
                const i = opts.indexOf(document.activeElement);
                opts[(i + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length].focus();
            });

            // Escape and clicks outside close the menu and the panel
            document.addEventListener('keydown', function (e) {
                if (e.key !== 'Escape') return;
                if (!searchByMenu.hidden) { openSearchBy(false); searchByBtn.focus(); }
                if (!filterPanel.hidden) { openFilter(false); filterBtn.focus(); }
            });
            document.addEventListener('click', function (e) {
                if (!(e.target instanceof Element)) return;
                if (!searchByMenu.hidden && !e.target.closest('.invoices-searchbox')) openSearchBy(false);
                if (!filterPanel.hidden && !e.target.closest('.invoices-filter')) openFilter(false);
            });

            invSearch.addEventListener('input', applyInvoices);
            const invClear = document.getElementById('invoices_search_clear');
            invClear.addEventListener('mousedown', function (e) { e.preventDefault(); });
            invClear.addEventListener('click', function () {
                invSearch.value = '';
                applyInvoices();
                invSearch.focus();
            });

            // BDI Invoice (number) and Status (Past Due, Unpaid, Paid): ascending, then descending
            const statusRank = { 'Past Due': 0, 'Unpaid': 1, 'Paid': 2 };
            const invSortValue = function (tr, key) {
                return key === 'invoice' ? Number(tr.cells[0].textContent) : (statusRank[tr.cells[6].textContent.trim()] || 0);
            };
            invoicesTable.querySelectorAll('.orders-sort').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const th = btn.closest('th');
                    const dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
                    invoicesTable.querySelectorAll('th[aria-sort]').forEach(function (other) { other.setAttribute('aria-sort', 'none'); });
                    th.setAttribute('aria-sort', dir);
                    Array.from(invBody.rows).sort(function (a, b) {
                        const diff = invSortValue(a, btn.dataset.sort) - invSortValue(b, btn.dataset.sort);
                        return dir === 'ascending' ? diff : -diff;
                    }).forEach(function (tr) {
                        invBody.append(tr);
                        invListEl.append(invItemFor.get(tr));
                    });
                    restripeInvoices();
                });
            });

            // Full Statement (button and the SM/XSM link): no statement PDF yet, so the print dialog stands in
            document.querySelectorAll('[data-statement]').forEach(function (btn) {
                btn.addEventListener('click', function () { window.print(); });
            });

            renderPills();
            applyInvoices();
        } // end if (invoicesTable)

        // Action Center (action_center.html), Figma "action center" (SmartSUPPLY). The table (LG+) is the source; the
        // accordion list (MD and smaller) is built from it: requisition and status, then its details, Go To
        // Requisition and Send Reminder. Filter By narrows to a status; unchecking Show All Accounts keeps this
        // account's requisitions (the table's data-account). The welcome names the Assisted Service Mode login.
        const acTable = document.getElementById('ac_table');
        if (acTable) {
            const acSession = readAsmSession();
            if (acSession && acSession.customer) document.getElementById('ac_user').textContent = acSession.customer.split(' ')[0];   // first name

            const acBody = acTable.tBodies[0];
            const acRows = Array.from(acBody.rows);
            const acListEl = document.querySelector('#ac_list .orders-list-items');
            const acStatus = document.getElementById('ac_status');
            const acItemFor = new Map();
            // List details: label and the table column it comes from (Pending On: the row's data-pending-on)
            const acDetails = [['Date Created', 1], ['Work Order', 2], ['Requested By', 3], ['Items', 4], ['Total', 5], ['Account', 7], ['Pending On', -1]];
            acRows.forEach(function (tr, i) {
                const cells = tr.cells;
                const reqNo = cells[0].textContent.trim();
                const status = cells[6].textContent.trim();
                const bodyId = 'ac_item_' + (i + 1);
                const li = document.createElement('li');
                li.className = 'orders-item ac-item';
                const toggle = document.createElement('button');
                toggle.type = 'button';
                toggle.className = 'orders-item-toggle ac-item-toggle';
                toggle.setAttribute('aria-expanded', 'false');
                toggle.setAttribute('aria-controls', bodyId);
                toggle.setAttribute('aria-label', 'Requisition ' + reqNo + ', ' + status);
                toggle.innerHTML = '<span class="ac-item-no"></span><span class="ac-item-status"></span>' +
                    '<img class="orders-item-chevron" src="images/icons/orders/chevron_24.svg" alt="" width="24" height="24">';
                toggle.querySelector('.ac-item-no').textContent = reqNo;
                toggle.querySelector('.ac-item-status').textContent = status;
                const body = document.createElement('div');
                body.className = 'orders-item-body';
                body.id = bodyId;
                body.hidden = true;
                const dl = document.createElement('dl');
                dl.className = 'orders-item-details';
                acDetails.forEach(function (detail) {
                    const row = document.createElement('div');
                    row.className = 'orders-detail';
                    const dt = document.createElement('dt');
                    dt.textContent = detail[0];
                    const dd = document.createElement('dd');
                    if (detail[1] < 0) {
                        if (tr.dataset.pendingOn) {
                            const who = document.createElement('span');
                            who.className = 'ac-pending-on';
                            who.textContent = tr.dataset.pendingOn;
                            dd.append(who);
                        }
                    } else {
                        dd.textContent = cells[detail[1]].textContent.trim();
                    }
                    row.append(dt, dd);
                    dl.append(row);
                });
                // Go To Requisition (no page yet) and Send Reminder
                const actions = document.createElement('div');
                actions.className = 'ac-item-actions';
                actions.innerHTML = '<a class="ac-link" href="#">Go To Requisition</a><button type="button" class="ac-link ac-remind">Send Reminder</button>';
                actions.querySelector('.ac-remind').setAttribute('aria-label', 'Send reminder for requisition ' + reqNo);
                body.append(dl, actions);
                toggle.addEventListener('click', function () {
                    const open = toggle.getAttribute('aria-expanded') !== 'true';
                    toggle.setAttribute('aria-expanded', String(open));
                    body.hidden = !open;
                });
                li.append(toggle, body);
                acListEl.append(li);
                acItemFor.set(tr, li);
            });
            const setAllAc = function (open) {
                acListEl.querySelectorAll('.orders-item-toggle').forEach(function (t) {
                    t.setAttribute('aria-expanded', String(open));
                    document.getElementById(t.getAttribute('aria-controls')).hidden = !open;
                });
            };
            document.getElementById('ac_collapse_all').addEventListener('click', function () { setAllAc(false); });
            document.getElementById('ac_expand_all').addEventListener('click', function () { setAllAc(true); });

            // Send Reminder: no messaging yet, so it just confirms
            acListEl.addEventListener('click', function (e) {
                const btn = e.target.closest('.ac-remind');
                if (!btn || btn.disabled) return;
                btn.textContent = 'Reminder Sent';
                btn.disabled = true;
                acStatus.textContent = 'Reminder sent';
            });

            // Filter By (status) and Show All Accounts
            const acFilter = document.getElementById('ac_filter');
            const acAll = document.getElementById('ac_all_accounts');
            const applyAc = function () {
                const status = acFilter.value;
                const account = acAll.checked ? '' : acTable.dataset.account;
                let shown = 0;
                let n = 0;
                acRows.forEach(function (tr) {
                    const match = (!status || tr.cells[6].textContent.trim() === status) && (!account || tr.cells[7].textContent.trim() === account);
                    tr.hidden = !match;
                    acItemFor.get(tr).hidden = !match;
                    if (match) { shown++; tr.classList.toggle('is-alt', n++ % 2 === 0); }
                });
                document.getElementById('ac_table_empty').hidden = shown > 0;
                document.getElementById('ac_list_empty').hidden = shown > 0;
                document.getElementById('ac_pagination').hidden = shown === 0;
                acStatus.textContent = shown + (shown === 1 ? ' requisition' : ' requisitions') + ' shown';
            };
            acFilter.addEventListener('change', applyAc);
            acAll.addEventListener('change', applyAc);
            applyAc();
            acStatus.textContent = '';
        } // end if (acTable)

        // Scanned items (Barcode Scanner Save -> scanned_items.html). Prototype only: the list lives in this browser tab
        // (sessionStorage), newest first. Item details come from the sample products (data/products.json); nothing goes
        // to SAP.
        const SCANNED_KEY = 'bdi_scanned';
        const SCANNED_MSG_KEY = 'bdi_scanned_msg';   // a message for the next page (Item saved / Item deleted)
        const SCANNED_BY = 'Steve Rogers';           // sample name (Figma)

        // What the mock camera "scans", in order: first the EBC 1641 2RS bearing (barcode 19370, the bin label photo),
        // then the SKF 16290 oil seal, then the other SmartSUPPLY items (products with a reorder rule), round again.
        // The next item is the one after those already saved, so scanning again before saving gets the same item.
        // Every scan after the first gets a random barcode.
        const SCAN_FIRST_BARCODE = '19370';
        const SCAN_ORDER = ['18151346', '1243529'];
        let scanProductsPromise = null;
        function loadScanProducts() {
            if (!scanProductsPromise) {
                scanProductsPromise = fetch('data/products.json')
                    .then(function (res) { return res.json(); })
                    .then(function (data) { return data.products || []; })
                    .catch(function () { return []; });
            }
            return scanProductsPromise;
        }
        function ssOf(product) { return (product.scenarios && product.scenarios.ss) || {}; }
        function nextScanProduct(products) {
            const order = SCAN_ORDER.concat(products.filter(function (p) {
                return ssOf(p).reorder && SCAN_ORDER.indexOf(p.bdiNo) < 0;
            }).map(function (p) { return p.bdiNo; }));
            const bdiNo = order[readScanned().length % order.length];
            return products.find(function (p) { return p.bdiNo === bdiNo; }) || null;
        }
        // A product's fields as the scanner and the scanned items show them. SAP Global No. = the product title.
        function scanItemOf(product) {
            const ss = ssOf(product);
            return {
                bdiNo: product.bdiNo, globalNo: product.title, location: ss.bin || '', mfr: product.mfrPart,
                reorder: ss.reorder ? ss.reorder.type : '', brand: product.brand, description: product.description || '',
                keepFillMax: ss.reorder && ss.reorder.type === 'KEEP_FILL_COUNT' ? String(ss.reorder.maxOrder) : '',   // KeepFill items only
                part: [product.brand.toUpperCase(), product.mfrPart, product.name].join(' : ')
            };
        }
        // A typed SAP Global No. (or Mfr Part No. or BDI No.), any case
        function findScanProduct(products, typed) {
            const t = typed.trim().toUpperCase();
            return products.find(function (p) {
                return [p.title, p.mfrPart, p.bdiNo].some(function (v) { return String(v).toUpperCase() === t; });
            }) || null;
        }

        function readScanned() {
            try {
                const list = JSON.parse(sessionStorage.getItem(SCANNED_KEY) || '[]');
                return Array.isArray(list) ? list : [];
            } catch (err) { return []; }
        }
        function saveScanned(list) {
            try { sessionStorage.setItem(SCANNED_KEY, JSON.stringify(list)); } catch (err) { /* private mode: not kept */ }
        }
        function setScannedMessage(text) {
            try { sessionStorage.setItem(SCANNED_MSG_KEY, text); } catch (err) { /* not shown */ }
        }
        function scanTime(d) {
            const two = function (n) { return String(n).padStart(2, '0'); };
            return two(d.getMonth() + 1) + '/' + two(d.getDate()) + '/' + d.getFullYear() + ' ' + two(d.getHours()) + ':' + two(d.getMinutes());
        }

        // Barcode Scanner (barcode_scanner.html), Figma "barcode scanner" (SmartSUPPLY). The scanner icon opens the mock
        // camera, which comes back with the barcode (kept in a hidden field). Save and scan more needs a barcode; it
        // adds the item to the scanned items (the same barcode again adds to its quantity), confirms and clears the
        // form for the next scan; Save and Review saves the same way, then opens scanned_items.html. The pill's trash
        // (at 1) clears the item.
        const bsForm = document.getElementById('bs_form');
        if (bsForm) {
            const bsBarcode = document.getElementById('bs_barcode');   // hidden
            const bsScanLink = document.getElementById('bs_scan_link');
            const bsError = document.getElementById('bs_barcode_error');
            const bsStatus = document.getElementById('bs_status');
            const bsPill = buildQtyPill('the item');
            bsPill.setAttribute('aria-label', 'Quantity');
            document.getElementById('bs_qty').append(bsPill);
            const bsQtyInput = bsPill.querySelector('.plp-qty-input');
            const setBsQty = function (qty) {
                renderQtyPill(bsPill, qty);
                if (qty <= 1) bsPill.querySelector('.plp-qty-minus').setAttribute('aria-label', 'Clear the item');
            };
            const showBsError = function (on) { bsError.hidden = !on; };
            // Reorder Type and Part Info are never typed in: disabled (gray) until a barcode is scanned, then read only (the
            // same gray) with the item's details, so they can still be reached and read. Once scanned, the hint at the top
            // ("Click the barcode icon...") goes away and "Enter Quantity in Bin" shows above the pill.
            const bsDetails = [document.getElementById('bs_reorder'), document.getElementById('bs_part')];
            const bsHint = document.getElementById('bs_hint');
            const bsQtyLabel = document.getElementById('bs_qty_label');
            const setBsDetailsEnabled = function (on) {
                bsDetails.forEach(function (el) { el.disabled = !on; el.readOnly = on; });
                bsHint.hidden = on;
                bsQtyLabel.hidden = !on;
            };
            // The scanned (or looked up) product's fields (scanItemOf), saved with the item; null for an unknown number
            let bsItem = null;
            let bsProducts = [];
            const fillBs = function (item) {
                bsItem = item;
                setBsDetailsEnabled(true);
                document.getElementById('bs_reorder').value = item ? item.reorder : '';
                document.getElementById('bs_part').value = item ? item.part : '';
                // KeepFill Max, right of Reorder Type: only for a KeepFill item (BDI 1243529)
                const keepFill = item ? item.keepFillMax : '';
                document.getElementById('bs_keepfill_field').hidden = !keepFill;
                document.getElementById('bs_keepfill').value = keepFill;
                // Above the pill: a KeepFill item asks for the quantity wanted, the others for what's in the bin
                bsQtyLabel.textContent = keepFill ? 'Enter Desired Quantity' : 'Enter Quantity in Bin';
            };
            // "Save and Review (n)": how many items are saved and waiting for review
            const bsReview = document.getElementById('bs_review');
            const setBsReviewCount = function () {
                const n = readScanned().length;
                bsReview.textContent = 'Save and Review' + (n ? ' (' + n + ')' : '');
            };
            setBsReviewCount();
            const clearBs = function () {
                bsForm.reset();
                bsBarcode.value = '';   // reset() doesn't clear a hidden field
                bsItem = null;
                document.getElementById('bs_keepfill_field').hidden = true;
                bsQtyLabel.textContent = 'Enter Quantity in Bin';
                setBsDetailsEnabled(false);
                setBsQty(1);
                showBsError(false);
                bsScanLink.focus();     // ready for the next scan
            };
            // Prototype only, not for production: Reset (next to WIP) removes every scanned item, here and on
            // scanned_items.html, and clears the form, so the demo starts over with BDI 18151346
            const bsReset = document.getElementById('bs_reset');
            if (bsReset) {
                bsReset.addEventListener('click', function () {
                    try {
                        sessionStorage.removeItem(SCANNED_KEY);
                        sessionStorage.removeItem(SCANNED_MSG_KEY);
                    } catch (err) { /* private mode: nothing kept anyway */ }
                    history.replaceState(null, '', location.pathname + (/[?&]net=off/.test(location.search) ? '?net=off' : ''));   // drop ?scan / &sku
                    clearBs();
                    setBsReviewCount();
                    bsReset.focus();
                    showPageMessage('Prototype reset: all scanned items removed');
                });
            }
            setBsQty(1);

            bsPill.querySelector('.plp-qty-minus').addEventListener('click', function () {
                const qty = parseInt(bsPill.dataset.qty, 10);
                if (qty > 1) { setBsQty(qty - 1); return; }
                clearBs();
                bsStatus.textContent = 'Item cleared';
            });
            bsPill.querySelector('.plp-qty-plus').addEventListener('click', function () {
                setBsQty(parseInt(bsPill.dataset.qty, 10) + 1);
            });
            bsQtyInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); bsQtyInput.blur(); } });
            bsQtyInput.addEventListener('change', function () {
                const typed = bsQtyInput.value.trim();
                if (!/^[0-9]+$/.test(typed) || parseInt(typed, 10) < 1) { bsQtyInput.value = bsPill.dataset.qty; return; }
                setBsQty(parseInt(typed, 10));
            });

            // Or the SAP Global No., typed next to the icon: Enter (or leaving the field) looks it up in the sample
            // products. A match fills its details; any other number leaves them empty. It stands in for the barcode.
            const bsGlobal = document.getElementById('bs_global');
            const applyBsGlobal = function () {
                const typed = bsGlobal.value.trim();
                if (!typed) return false;
                const product = findScanProduct(bsProducts, typed);
                const hit = !!product;
                bsBarcode.value = typed;
                fillBs(product ? scanItemOf(product) : null);
                showBsError(false);
                bsStatus.textContent = 'SAP Global No. ' + typed + (hit ? ' found' : ' entered') + '. ' + bsQtyLabel.textContent + '.';   // the label above the pill
                return true;
            };
            bsGlobal.addEventListener('keydown', function (e) {
                if (e.key !== 'Enter') return;
                e.preventDefault();   // Enter looks the number up; it doesn't save
                if (applyBsGlobal()) { bsQtyInput.focus(); bsQtyInput.select(); }
            });
            bsGlobal.addEventListener('change', applyBsGlobal);

            // Back from the mock camera (barcode_camera.html returns here with ?scan=<barcode>&sku=<BDI No.>): the scanned
            // product's details (data/products.json), the quantity at 1, ready to change. The query string is then dropped,
            // so a reload starts empty.
            const bsQuery = new URLSearchParams(window.location.search);
            const scanned = bsQuery.get('scan');
            const scannedSku = bsQuery.get('sku');
            loadScanProducts().then(function (products) {
                bsProducts = products;
                if (!scanned || bsBarcode.value !== scanned) return;   // cleared or changed meanwhile
                const sku = scannedSku || (scanned === SCAN_FIRST_BARCODE ? SCAN_ORDER[0] : '');
                const product = products.find(function (p) { return p.bdiNo === sku; });
                const item = product ? scanItemOf(product) : null;
                fillBs(item);
                bsGlobal.value = item ? item.globalNo : '';
                if (item && item.keepFillMax) bsStatus.textContent = 'Barcode ' + scanned + ' scanned. ' + bsQtyLabel.textContent + '.';
            });
            if (scanned && /^[0-9A-Za-z-]{1,40}$/.test(scanned)) {
                bsBarcode.value = scanned;
                setBsDetailsEnabled(true);
                setBsQty(1);
                bsStatus.textContent = 'Barcode ' + scanned + ' scanned. Enter the quantity in the bin.';
                bsQtyInput.focus();
                bsQtyInput.select();
                history.replaceState(null, '', window.location.pathname);
            }

            // Prototype only: from the Action Center's "+" (?net=off), a lost connection first (4 seconds), then
            // "Downloading Catalog" (3 seconds), then the form. The query string is dropped, so a reload starts at the form.
            const bsWait = document.getElementById('bs_wait');
            if (!scanned && new URLSearchParams(window.location.search).get('net') === 'off') {
                const bsOffline = document.getElementById('bs_offline');
                const bsLoading = document.getElementById('bs_loading');
                bsHint.hidden = true;
                bsForm.hidden = true;
                bsWait.hidden = false;
                bsStatus.textContent = 'No connection. Connect to a network to download the catalog.';
                history.replaceState(null, '', window.location.pathname);
                setTimeout(function () {
                    bsOffline.hidden = true;
                    bsLoading.hidden = false;
                    bsStatus.textContent = 'Downloading catalog';
                }, 4000);
                setTimeout(function () {
                    bsWait.hidden = true;
                    bsHint.hidden = false;
                    bsForm.hidden = false;
                    bsStatus.textContent = 'Catalog downloaded. ' + bsHint.textContent;
                }, 7000);
            }

            bsForm.addEventListener('submit', function (e) {
                e.preventDefault();
                if (!bsBarcode.value.trim()) applyBsGlobal();   // typed, then Save straight away
                if (!bsBarcode.value.trim()) { showBsError(true); bsScanLink.focus(); return; }
                const code = bsBarcode.value.trim();
                const qty = parseInt(bsPill.dataset.qty, 10) || 1;
                const known = bsItem || {};
                const reorder = document.getElementById('bs_reorder').value.trim();
                const part = document.getElementById('bs_part').value.trim();
                const list = readScanned();
                // The same product again (scanned or typed) adds to its quantity
                const at = list.findIndex(function (i) { return known.bdiNo ? i.bdiNo === known.bdiNo : i.barcode === code; });
                let item;
                if (at > -1) {
                    item = list.splice(at, 1)[0];
                    item.qty = (parseInt(item.qty, 10) || 0) + qty;
                    if (reorder) item.reorder = reorder;
                    if (part) item.part = part;
                    if (known.globalNo) item.globalNo = known.globalNo;
                    if (known.keepFillMax) item.keepFillMax = known.keepFillMax;
                } else {
                    item = { barcode: code, bdiNo: known.bdiNo || '', globalNo: known.globalNo || '', keepFillMax: known.keepFillMax || '', location: known.location || '', qty: qty, scannedBy: SCANNED_BY, mfr: known.mfr || '',
                             reorder: reorder, brand: known.brand || '', description: known.description || '', part: part };
                }
                item.scanned = scanTime(new Date());
                list.unshift(item);
                saveScanned(list);
                if (e.submitter && e.submitter.id === 'bs_review') {   // Save and Review: on to the list
                    setScannedMessage('Item saved');
                    window.location.href = 'scanned_items.html';
                    return;
                }
                clearBs();   // Save and scan more (and Enter): ready for the next scan, the cursor on the scanner icon
                setBsReviewCount();
                showPageMessage('Item saved');
            });
        } // end if (bsForm)

        // Mock camera (barcode_camera.html; prototype only, no camera): the photo of a bin label "scans" for about two
        // seconds, then the frame turns green with the number; at 3 seconds it goes back to the Barcode Scanner with
        // ?scan=<barcode>&sku=<BDI No.> (replace, so Back skips this page). Cancel or the X goes back without a scan.
        // The item is the next one in the scan order (nextScanProduct): the first scan is the bin label photo (19370);
        // later scans draw that item's label with a random barcode.
        const camEl = document.getElementById('cam');
        if (camEl) {
            let camTimers = [];
            let camCancelled = false;
            camEl.addEventListener('click', function (e) {
                if (e.target instanceof Element && e.target.closest('a')) { camCancelled = true; camTimers.forEach(clearTimeout); }
            });
            // A bin label like images/barcode/bin_label_19370.svg: name and bin at the top, bars drawn from the barcode
            const camLabel = function (product, code) {
                const esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
                let seed = parseInt(code, 10) || 1;
                const rand = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
                let bars = '';
                for (let x = 26; x < 330;) {
                    const w = [2, 2, 3, 4, 6][Math.floor(rand() * 5)];
                    bars += '<rect x="' + x + '" y="44" width="' + w + '" height="92"/>';
                    x += w + (rand() < 0.55 ? 0 : [2, 4, 6, 8][Math.floor(rand() * 4)]);
                }
                const bin = ssOf(product).bin;
                return '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="190" viewBox="0 0 360 190">' +
                    '<rect width="360" height="190" rx="6" fill="#fff"/>' +
                    '<text x="24" y="30" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="#000">' + esc(product.brand + ' ' + product.mfrPart) + '</text>' +
                    (bin ? '<text x="336" y="30" font-family="Arial, Helvetica, sans-serif" font-size="12" fill="#414143" text-anchor="end">BIN ' + esc(bin) + '</text>' : '') +
                    '<g fill="#000">' + bars + '</g>' +
                    '<text x="180" y="166" font-family="Courier New, monospace" font-size="22" letter-spacing="6" fill="#000" text-anchor="middle">' + esc(code) + '</text></svg>';
            };
            loadScanProducts().then(function (products) {
                if (camCancelled) return;
                const product = nextScanProduct(products);
                const first = readScanned().length === 0;
                let code = SCAN_FIRST_BARCODE;
                if (!first) {
                    do { code = String(10000 + Math.floor(Math.random() * 90000)); } while (code === SCAN_FIRST_BARCODE);
                    if (product) camEl.querySelector('.cam-photo').src = 'data:image/svg+xml,' + encodeURIComponent(camLabel(product, code));
                }
                camTimers.push(setTimeout(function () {
                    camEl.classList.add('is-found');
                    document.getElementById('cam_status').textContent = 'Barcode ' + code + ' found';
                }, 2000));
                camTimers.push(setTimeout(function () {
                    window.location.replace('barcode_scanner.html?scan=' + code + (product ? '&sku=' + product.bdiNo : ''));
                }, 3000));
            });
        } // end if (camEl)

        // Scanned Items (scanned_items.html), Figma "scanned items" (SmartSUPPLY), titled Scanned Locations. A card per
        // saved scan and Submit; the details view (?item=<barcode>, from the card's pencil)
        // is read only until Edit opens Barcode and Quantity (the button becomes Save). Delete removes the item and
        // goes back to the table.
        const siEl = document.getElementById('scanned_items');
        if (siEl) {
            const siSubmit = document.getElementById('si_submit');
            let siList = readScanned();
            const siMessage = (function () {
                try { const m = sessionStorage.getItem(SCANNED_MSG_KEY); sessionStorage.removeItem(SCANNED_MSG_KEY); return m; } catch (err) { return null; }
            })();
            const announce = function (text) { showPageMessage(text); };   // the message is a status (read out)

            const siText = function (value) { return value === undefined || value === null ? '' : String(value); };
            // SAP Global No. for items saved before it was kept with them: from data/products.json, by BDI No.
            let siProducts = [];
            const siGlobalOf = function (item) {
                if (item.globalNo) return item.globalNo;
                const product = item.bdiNo && siProducts.find(function (p) { return p.bdiNo === item.bdiNo; });
                return product ? product.title : '';
            };
            // A KeepFill item's max (data/products.json, scenarios.ss.reorder.maxOrder), for items saved before it was kept
            const siKeepFillMaxOf = function (item) {
                if (item.keepFillMax) return item.keepFillMax;
                const product = item.bdiNo && siProducts.find(function (p) { return p.bdiNo === item.bdiNo; });
                const reorder = product && product.scenarios && product.scenarios.ss && product.scenarios.ss.reorder;
                return reorder && reorder.type === 'KEEP_FILL_COUNT' ? String(reorder.maxOrder) : '';
            };
            // One read-only box: its name on the top border (dt), the value inside (dd); a <dl> of its own
            const siBox = function (label, value, wide) {
                const box = document.createElement('dl');
                box.className = 'si-box' + (wide ? ' si-box--wide' : '');
                const dt = document.createElement('dt');
                dt.className = 'si-box-label';
                dt.textContent = label;
                const dd = document.createElement('dd');
                dd.className = 'si-box-value';
                dd.textContent = siText(value);
                dd.title = siText(value);   // the whole value on hover when it's cut short
                box.append(dt, dd);
                return box;
            };
            const siCardRow = function () {
                const row = document.createElement('div');
                row.className = 'si-card-row';
                Array.prototype.slice.call(arguments).forEach(function (el) { row.append(el); });
                return row;
            };
            const siCards = document.getElementById('si_cards');

            // The quantity box and its pencil (Figma "edit - WIP", 32px). The pencil makes the quantity editable in place
            // (the box turns white with a blue border) and shows Delete (red) and Save (yellow) under it; Save or Enter
            // saves, the pencil again or Escape cancels, Delete removes the item. Submit waits while a card is being
            // edited. Qty on Hand can be 0 (an empty bin); Qty to Order (KeepFill) is 1 or more.
            let siEditing = 0;
            const setSiSubmitState = function () {
                const off = siList.length === 0 || siEditing > 0;
                siSubmit.disabled = off;
                siSubmit.classList.toggle('btn--disabled', off);
            };
            const siQtyRow = function (item) {
                const label = item.reorder === 'KEEP_FILL_COUNT' ? 'Qty to Order' : 'Qty on Hand';
                const min = item.reorder === 'KEEP_FILL_COUNT' ? 1 : 0;
                const what = siGlobalOf(item) || 'barcode ' + item.barcode;
                const name = label + ' for ' + what;
                const box = siBox(label, item.qty);
                const dd = box.querySelector('dd');
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'si-edit';
                btn.setAttribute('aria-label', 'Edit ' + name);
                btn.setAttribute('aria-expanded', 'false');
                const icon = document.createElement('img');
                icon.src = 'images/icons/orders/edit_32.svg';
                icon.alt = '';
                icon.width = icon.height = 32;
                btn.append(icon);
                const error = document.createElement('p');
                error.className = 'si-card-error';
                error.id = 'si_qty_error_' + item.barcode;
                error.hidden = true;
                // Delete and Save, under the quantity while editing
                const actions = document.createElement('div');
                actions.className = 'si-card-actions';
                actions.id = 'si_card_actions_' + item.barcode;
                actions.hidden = true;
                btn.setAttribute('aria-controls', actions.id);
                const del = document.createElement('button');
                del.type = 'button';
                del.className = 'btn btn--cancel si-card-delete';
                del.textContent = 'Delete';
                del.setAttribute('aria-label', 'Delete ' + what);
                const saveBtn = document.createElement('button');
                saveBtn.type = 'button';
                saveBtn.className = 'btn btn--primary si-card-save';
                saveBtn.textContent = 'Save';
                saveBtn.setAttribute('aria-label', 'Save ' + name);
                actions.append(del, saveBtn);
                let input = null;
                const setMode = function (editing) {
                    box.classList.toggle('is-editing', editing);
                    actions.hidden = !editing;
                    btn.setAttribute('aria-expanded', String(editing));
                    siEditing += editing ? 1 : -1;
                    setSiSubmitState();
                };
                const showError = function (text) {
                    error.textContent = text;
                    error.hidden = !text;
                    if (input) { if (text) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid'); }
                };
                const close = function () {
                    input = null;
                    dd.textContent = siText(item.qty);
                    dd.title = siText(item.qty);
                    showError('');
                    setMode(false);
                    btn.focus();
                };
                const save = function () {
                    const typed = input.value.trim();
                    if (!/^[0-9]+$/.test(typed) || parseInt(typed, 10) < min) {
                        showError(min ? 'Enter a whole number, 1 or more' : 'Enter a whole number, 0 or more');
                        input.focus();
                        return;
                    }
                    item.qty = parseInt(typed, 10);
                    saveScanned(siList);
                    close();
                    announce(label + ' saved');
                };
                btn.addEventListener('click', function () {
                    if (input) { close(); return; }   // the pencil again: cancel
                    input = document.createElement('input');
                    input.type = 'text';
                    input.className = 'si-box-input';
                    input.inputMode = 'numeric';
                    input.autocomplete = 'off';
                    input.value = siText(item.qty);
                    input.setAttribute('aria-label', name);
                    input.setAttribute('aria-describedby', error.id);
                    input.addEventListener('keydown', function (e) {
                        if (e.key === 'Enter') { e.preventDefault(); save(); }
                        else if (e.key === 'Escape') { e.preventDefault(); close(); }
                    });
                    dd.textContent = '';
                    dd.removeAttribute('title');
                    dd.append(input);
                    setMode(true);
                    input.focus();
                    input.select();
                });
                saveBtn.addEventListener('click', function () { if (input) save(); });
                actions.addEventListener('keydown', function (e) {
                    if (e.key === 'Escape' && input) { e.preventDefault(); close(); }
                });
                // Delete: the card goes; the cursor moves to the next card's pencil (or the one before, or Scan a Location)
                del.addEventListener('click', function () {
                    if (!input) return;   // only while this card is being edited
                    const li = wrap.closest('.si-card');
                    const next = li.nextElementSibling || li.previousElementSibling;
                    siList = siList.filter(function (i) { return i !== item; });
                    saveScanned(siList);
                    siEditing -= 1;
                    li.remove();
                    siCards.hidden = siList.length === 0;
                    document.getElementById('si_empty').hidden = siList.length > 0;
                    setSiSubmitState();
                    if (next) next.querySelector('.si-edit').focus();
                    else document.querySelector('#si_empty a').focus();
                    announce('Item deleted');
                });
                const wrap = document.createElement('div');
                wrap.className = 'si-card-qty';
                // KeepFill: its Max Keep_Fill (read only) first, then Qty to Order and the pencil
                const max = item.reorder === 'KEEP_FILL_COUNT' ? siKeepFillMaxOf(item) : '';
                wrap.append(max ? siCardRow(siBox('Max Keep_Fill', max), box, btn) : siCardRow(box, btn), error, actions);
                return wrap;
            };

            // A card per item (Figma "barcode label | fields"): SAP Global; BDI and EA of; Loc and Fill Type; then Qty on
            // Hand (for a KeepFill item: Max Keep_Fill, then Qty to Order, as the scanner's "Enter Desired Quantity") and the pencil.
            // EA of (the pack quantity) isn't in the sample data yet: 1.
            const renderSiTable = function () {
                siCards.textContent = '';
                siEditing = 0;   // a fresh list: nothing being edited
                siList.forEach(function (item) {
                    const li = document.createElement('li');
                    li.className = 'si-card';
                    const body = document.createElement('div');
                    body.className = 'si-card-body';
                    body.append(
                        siCardRow(siBox('SAP Global', siGlobalOf(item), true)),
                        siCardRow(siBox('BDI', item.bdiNo), siBox('EA of', item.packQty || 1)),
                        siCardRow(siBox('Loc', item.location), siBox('Fill Type', item.reorder)),
                        siQtyRow(item)
                    );
                    li.append(body);
                    siCards.append(li);
                });
                siCards.hidden = siList.length === 0;
                document.getElementById('si_empty').hidden = siList.length > 0;
                setSiSubmitState();
            };
            loadScanProducts().then(function (products) {   // fills in any missing SAP Global No.
                siProducts = products;
                if (!document.getElementById('si_list_view').hidden && siList.some(function (i) { return !i.globalNo || (i.reorder === 'KEEP_FILL_COUNT' && !i.keepFillMax); })) renderSiTable();
            });

            const code = new URLSearchParams(window.location.search).get('item');
            const current = code === null ? null : siList.find(function (i) { return i.barcode === code; });
            if (current) {
                // Details view
                document.getElementById('si_list_view').hidden = true;
                document.getElementById('si_detail_view').hidden = false;
                // The breadcrumb's Scanned Items goes back to the table
                const crumb = document.getElementById('si_crumb');
                const back = document.createElement('a');
                back.href = 'scanned_items.html';
                back.textContent = 'Scanned Items';
                crumb.textContent = '';
                crumb.append(back);
                crumb.classList.remove('active');
                crumb.removeAttribute('aria-current');

                const f = function (id) { return document.getElementById(id); };
                const siForm = f('si_form'), siBarcode = f('si_barcode'), siQty = f('si_qty'), siError = f('si_error'), siEdit = f('si_edit');
                let editing = false;
                const fill = function () {
                    f('si_detail_code').textContent = current.barcode;
                    document.title = 'Details for ' + current.barcode + ': SS';
                    siBarcode.value = current.barcode;
                    siQty.value = current.qty;
                    f('si_scanned').value = current.scanned || '';
                    f('si_by').value = current.scannedBy || '';
                    f('si_mfr').value = current.mfr || '';
                    f('si_reorder').value = current.reorder || '';
                    f('si_brand').value = current.brand || '';
                    f('si_part').value = current.part || '';
                };
                const showSiError = function (text, field) {
                    siError.textContent = text || '';
                    siError.hidden = !text;
                    [siBarcode, siQty].forEach(function (el) {
                        if (el === field) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
                    });
                    if (field) field.focus();
                };
                const setEditing = function (on) {
                    editing = on;
                    siBarcode.readOnly = !on;
                    siQty.readOnly = !on;
                    siEdit.textContent = on ? 'Save' : 'Edit';
                    if (on) { siBarcode.focus(); siBarcode.select(); }
                };
                fill();

                const saveSi = function () {
                    const newCode = siBarcode.value.trim();
                    const typed = siQty.value.trim();
                    if (!newCode) { showSiError('Enter a barcode', siBarcode); return; }
                    if (!/^[0-9]+$/.test(typed) || parseInt(typed, 10) < 1) { showSiError('Enter a quantity of 1 or more', siQty); return; }
                    if (newCode !== current.barcode && siList.some(function (i) { return i.barcode === newCode; })) {
                        showSiError('Barcode ' + newCode + ' is already in the list', siBarcode); return;
                    }
                    showSiError('');
                    current.barcode = newCode;
                    current.qty = parseInt(typed, 10);
                    saveScanned(siList);
                    history.replaceState(null, '', 'scanned_items.html?item=' + encodeURIComponent(newCode));
                    fill();
                    setEditing(false);
                    siEdit.focus();
                    announce('Changes saved');
                };
                siEdit.addEventListener('click', function () { if (editing) saveSi(); else setEditing(true); });
                siForm.addEventListener('submit', function (e) { e.preventDefault(); if (editing) saveSi(); });
                f('si_delete').addEventListener('click', function () {
                    saveScanned(siList.filter(function (i) { return i !== current; }));
                    setScannedMessage('Item deleted');
                    window.location.replace('scanned_items.html');   // Back doesn't return to the deleted item
                });
            } else {
                // Table view
                if (code !== null) history.replaceState(null, '', window.location.pathname);   // unknown item: the table
                renderSiTable();
                // Submit (prototype): the modal waits for the network (4 seconds), then submits (4 seconds); then the list
                // is emptied (Figma "scanned items | empty") and a green "Submitted" message shows at the upper right.
                const siModal = document.getElementById('si_modal');
                // It can't be closed while it runs: Escape is ignored, and if the browser closes it anyway it opens again
                let siSubmitting = false;
                siModal.addEventListener('cancel', function (e) { e.preventDefault(); });
                siModal.addEventListener('keydown', function (e) { if (e.key === 'Escape') e.preventDefault(); });
                siModal.addEventListener('close', function () { if (siSubmitting) siModal.showModal(); });
                const siModalStep = function (title, spinning) {
                    document.getElementById('si_modal_title').textContent = title;
                    document.getElementById('si_modal_offline').hidden = spinning;
                    document.getElementById('si_modal_spinner').hidden = !spinning;
                    document.getElementById('si_modal_status').textContent = title;
                };
                siSubmit.addEventListener('click', function () {
                    if (!siList.length || siModal.open) return;
                    clearInterval(siNoConnection);   // the lost-signal demo stops here
                    siModalStep('Waiting for Network Connection', false);
                    siSubmitting = true;
                    siModal.showModal();
                    setTimeout(function () { siModalStep('Submitting Quantities', true); }, 4000);
                    setTimeout(function () {
                        siList = [];
                        saveScanned(siList);
                        siSubmitting = false;
                        siModal.close();
                        renderSiTable();   // the empty list: "No scanned items. Scan a Location", Submit gray
                        document.getElementById('si_toast').hidden = false;   // "Submitted", until its X closes it
                        document.getElementById('si_status').textContent = 'Submitted';
                        document.querySelector('#si_empty a').focus();
                    }, 8000);
                });
            }
            if (siMessage) announce(siMessage);
            const siToastClose = document.getElementById('si_toast_close');
            if (siToastClose) {
                siToastClose.addEventListener('click', function () {
                    document.getElementById('si_toast').hidden = true;
                    document.getElementById('si_status').textContent = '';
                    const link = document.querySelector('#si_empty a');
                    if (link && !document.getElementById('si_empty').hidden) link.focus();
                });
            }

            // Prototype only, not for production: Reset (next to WIP, as on the Barcode Scanner) removes every scanned
            // item, here and on barcode_scanner.html
            const siReset = document.getElementById('si_reset');
            if (siReset) {
                siReset.addEventListener('click', function () {
                    try {
                        sessionStorage.removeItem(SCANNED_KEY);
                        sessionStorage.removeItem(SCANNED_MSG_KEY);
                    } catch (err) { /* private mode: nothing kept anyway */ }
                    if (current) {   // details view: back to the (empty) list
                        setScannedMessage('Prototype reset: all scanned items removed');
                        window.location.replace('scanned_items.html');
                        return;
                    }
                    siList = [];
                    renderSiTable();
                    siReset.focus();
                    announce('Prototype reset: all scanned items removed');
                });
            }

            // Prototype only: a lost-signal demo. Every 8 seconds the message bar shows "No Connection" (error style) for
            // 2 seconds.
            const siNoConnection = setInterval(function () { showPageMessage('No Connection', true, false, 2000); }, 8000);
        } // end if (siEl)

        // Prototype only (orders_B2B.html, quotes_B2B.html, invoices_B2B.html): the corner switches (.proto-toggle)
        // show or hide the Account and Branch fields, each on its own (data-proto-target = the field's id). A hidden
        // filtering field (data-filter) is emptied ("All"), so the list isn't narrowed by something you can't see. With
        // both hidden, their row is hidden too. On Orders and Quotes the fields are in the Filter panel: setupPillFilter
        // drops a hidden field's pill, and with both hidden hides Filter and the pills. Remembered per browser (localStorage,
        // by switch id).
        const protoBoxes = Array.from(document.querySelectorAll('.proto-toggle input[data-proto-target]'));
        if (protoBoxes.length) {
            const applyProtoSwitches = function () {
                protoBoxes.forEach(function (box) {
                    const field = document.getElementById(box.dataset.protoTarget);
                    if (!field) return;
                    field.hidden = !box.checked;
                    const select = field.querySelector('[data-filter]');
                    if (!box.checked && select && select.value) {
                        select.value = '';
                        select.dispatchEvent(new Event('change'));
                    }
                    try { localStorage.setItem(box.id, box.checked ? '1' : '0'); } catch (e) { /* not saved */ }
                });
                document.querySelectorAll('.list-filters').forEach(function (group) {
                    const anyShown = Array.from(group.children).some(function (child) { return !child.hidden; });
                    group.hidden = !anyShown;
                });
                // Pages with more to update (Orders, Quotes: the Filter row and its pills) listen for this
                document.dispatchEvent(new CustomEvent('proto:switches'));
            };
            protoBoxes.forEach(function (box) {
                try { box.checked = localStorage.getItem(box.id) !== '0'; } catch (e) { /* default: shown */ }
                box.addEventListener('change', applyProtoSwitches);
            });
            applyProtoSwitches();
        }

        // Quote Details (quotedetail_B2B.html, quotedetail_B2C.html), Figma "Quote Detail | Active". Open by default;
        // ?status=expired (an expired row on the Quotes page) shows the "Expired" pill and banner, and Request New Quote instead
        // of Add All Items To Cart and each item's Add To Cart. The quoted quantities are fixed. Add To Cart adds that
        // item at its quoted quantity, Add All Items To Cart adds every item; both open the mini cart. Email Quote opens
        // an email with the quote number and link; Download PDF opens the print dialog (no quote PDF yet).
        const quoteDetailEl = document.getElementById('quote_detail');
        if (quoteDetailEl) {
            const quoteItemsEl = document.getElementById('quote_items');
            const quoteStatus = document.getElementById('quote_detail_status');

            const quoteParams = new URLSearchParams(window.location.search);
            // The quote number from the Quotes page link (digits only), in the title and the breadcrumb
            const quoteNo = quoteParams.get('quote');
            if (quoteNo && /^[0-9]{1,12}$/.test(quoteNo)) {
                document.getElementById('quote_number').textContent = quoteNo;
                document.getElementById('quote_crumb').textContent = 'Quote ' + quoteNo;
                document.title = document.title.replace('Quote Details', 'Quote ' + quoteNo);
            }
            if (quoteParams.get('status') === 'expired') {
                // Figma "Quote Detail | Expired". The expired rows on the Quotes page (contact, customer ref, quote
                // date, expiration); any other quote uses the first one's
                const expiredQuotes = {
                    '0007454410': ['Purchasing Dept', '', '07/15/2024', '08/14/2025'],
                    '0007452524': ['Buyer, Cleveland, OH', '', '07/10/2024', '08/09/2024'],
                    '0007451575': ['', '', '06/18/2024', '07/18/2024']
                };
                const info = expiredQuotes[quoteNo] || expiredQuotes['0007454410'];
                ['quote_contact', 'quote_ref', 'quote_date', 'quote_expiration'].forEach(function (id, i) {
                    document.getElementById(id).textContent = info[i] || '—';
                });
                // The prototype's "today" is November 15, 2026 (an open quote has "12 days left" until November 27)
                const parts = info[3].split('/');
                const expires = new Date(+parts[2], parts[0] - 1, +parts[1]);
                const daysAgo = Math.round((new Date(2026, 10, 15) - expires) / 86400000);
                const pill = document.getElementById('quote_status_pill');
                pill.textContent = 'Expired';
                pill.classList.add('quote-status-pill--expired');
                document.getElementById('quote_validity').classList.add('quote-validity--expired');
                document.getElementById('quote_validity_title').textContent = 'Expired on ' +
                    expires.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
                document.getElementById('quote_validity_text').textContent = 'Expired ' + daysAgo + ' days ago';
                document.getElementById('quote_active_actions').hidden = true;
                document.getElementById('quote_expired_actions').hidden = false;
                document.getElementById('quote_summary_note').hidden = true;
                quoteItemsEl.querySelectorAll('.quote-item-add').forEach(function (btn) { btn.hidden = true; });
            }

            function addQuoteItemToCart(card) {
                if (!window.addToMiniCart) return;
                const image = card.querySelector('.plp-card-image');
                const sku = card.querySelector('.plp-card-ids dd').textContent.trim();
                const key = 'quote_item_' + sku;
                const before = window.getMiniCartQty ? window.getMiniCartQty(key) : 0;
                window.addToMiniCart(Object.assign(readCardDetails(card), {
                    key: key,
                    sku: sku,
                    name: card.querySelector('.plp-card-title').textContent.trim(),
                    price: '$' + Number(card.dataset.price).toFixed(2) + ' / each',
                    image: image.getAttribute('src'),
                    imageAlt: image.alt
                }), null, true);
                window.setMiniCartQty(key, before + parseInt(card.dataset.qty, 10));
            }
            quoteDetailEl.addEventListener('click', function (e) {
                const favoriteBtn = e.target.closest('.plp-card-favorite');
                if (favoriteBtn) {
                    const on = favoriteBtn.getAttribute('aria-pressed') !== 'true';
                    favoriteBtn.setAttribute('aria-pressed', String(on));
                    const item = favoriteBtn.dataset.item;
                    favoriteBtn.setAttribute('aria-label', on ? 'Remove ' + item + ' from favorites' : 'Add ' + item + ' to favorites');
                    quoteStatus.textContent = item + (on ? ' added to' : ' removed from') + ' favorites';
                    return;
                }
                if (e.target.closest('#quote_email')) {
                    const no = document.getElementById('quote_number').textContent.trim();
                    window.location.href = 'mailto:?subject=' + encodeURIComponent('BDI Quote ' + no) +
                        '&body=' + encodeURIComponent('Quote ' + no + ': ' + window.location.href);
                    return;
                }
                if (e.target.closest('#quote_download_pdf')) { window.print(); return; }
                const copyBtn = e.target.closest('.plp-copy');
                if (copyBtn) {
                    const value = copyBtn.dataset.copy;
                    navigator.clipboard.writeText(value)
                        .then(function () { quoteStatus.textContent = 'Copied ' + value; showCopied(copyBtn); })
                        .catch(function () { quoteStatus.textContent = 'Copy failed'; });
                    return;
                }
                const addBtn = e.target.closest('.quote-item-add, #quote_add_all');
                if (addBtn) {
                    e.stopPropagation();
                    if (addBtn.id === 'quote_add_all') quoteItemsEl.querySelectorAll('.quote-item').forEach(addQuoteItemToCart);
                    else addQuoteItemToCart(addBtn.closest('.quote-item'));
                    document.getElementById('cart').click();
                }
            });
        } // end if (quoteDetailEl)

        // Order Detail (order_detail_B2B.html, order_detail_B2C.html). ?order=<number> (an order on the Orders page) puts that number in the
        // title. Order Again adds every item at its ordered quantity and price paid, then opens the mini cart. Email opens
        // a new email about the order. The "All" heart adds (or removes) every item to favorites; each item's heart and
        // copy work as on the PLP. Tracking numbers would open the carrier's site (not in the prototype).
        const orderDetailEl = document.getElementById('order_detail');
        if (orderDetailEl) {
            const orderStatus = document.getElementById('order_detail_status');
            const orderFavAll = document.getElementById('order_fav_all');

            // Prototype only: the corner switch shows the gray cards version (on) or the plain one (off) at MD and
            // smaller. Remembered per browser (localStorage), off (plain) by default.
            const orderCardsBox = document.getElementById('proto_order_cards');
            if (orderCardsBox) {
                try { orderCardsBox.checked = localStorage.getItem('proto_order_cards') === '1'; } catch (err) { /* default: off */ }
                const applyOrderCards = function () {
                    orderDetailEl.classList.toggle('order-detail--cards', orderCardsBox.checked);
                    try { localStorage.setItem('proto_order_cards', orderCardsBox.checked ? '1' : '0'); } catch (err) { /* not saved */ }
                };
                orderCardsBox.addEventListener('change', applyOrderCards);
                applyOrderCards();
            }
            const orderNo = new URLSearchParams(window.location.search).get('order');
            if (orderNo && /^[0-9]{1,12}$/.test(orderNo)) {
                document.getElementById('order_number').textContent = orderNo;
                document.getElementById('order_crumb').textContent = 'Order ' + orderNo;   // the breadcrumb
                document.title = 'Order ' + orderNo + ': ' + document.title.split(':').pop().trim();  // keeps B2B or B2C
            }

            function addOrderItemToCart(card, qty) {
                if (!window.addToMiniCart) return;
                const image = card.querySelector('.plp-card-image');
                const sku = card.querySelector('.plp-card-ids dd').textContent.trim();
                const key = 'order_item_' + sku;
                const before = window.getMiniCartQty ? window.getMiniCartQty(key) : 0;
                window.addToMiniCart(Object.assign(readCardDetails(card), {
                    key: key,
                    sku: sku,
                    name: card.querySelector('.plp-card-title').textContent.trim(),
                    price: '$' + Number(card.dataset.price).toFixed(2) + ' / each',
                    image: image.getAttribute('src'),
                    imageAlt: image.alt
                }), null, true);
                window.setMiniCartQty(key, before + qty);
            }

            function setOrderFavorite(btn, on) {
                btn.setAttribute('aria-pressed', String(on));
                const item = btn.dataset.item;
                btn.setAttribute('aria-label', on ? 'Remove ' + item + ' from favorites' : 'Add ' + item + ' to favorites');
            }
            // "All" shows as pressed once every item is a favorite
            function syncOrderFavAll() {
                if (!orderFavAll) return;
                const hearts = orderDetailEl.querySelectorAll('.plp-card-favorite');
                const all = hearts.length > 0 && Array.prototype.every.call(hearts, function (b) { return b.getAttribute('aria-pressed') === 'true'; });
                orderFavAll.setAttribute('aria-pressed', String(all));
                orderFavAll.setAttribute('aria-label', all ? 'Remove all items from favorites' : 'Add all items to favorites');
            }

            orderDetailEl.addEventListener('click', function (e) {
                const favoriteBtn = e.target.closest('.plp-card-favorite');
                if (favoriteBtn) {
                    setOrderFavorite(favoriteBtn, favoriteBtn.getAttribute('aria-pressed') !== 'true');
                    syncOrderFavAll();
                    return;
                }
                if (e.target.closest('#order_fav_all')) {
                    const on = orderFavAll.getAttribute('aria-pressed') !== 'true';
                    orderDetailEl.querySelectorAll('.plp-card-favorite').forEach(function (btn) { setOrderFavorite(btn, on); });
                    syncOrderFavAll();
                    orderStatus.textContent = on ? 'All items added to favorites' : 'All items removed from favorites';
                    return;
                }
                if (e.target.closest('#order_email')) {
                    const no = document.getElementById('order_number').textContent.trim();
                    window.location.href = 'mailto:?subject=' + encodeURIComponent('BDI Order ' + no) +
                        '&body=' + encodeURIComponent('Order ' + no + ': ' + window.location.href);
                    return;
                }
                const trackingLink = e.target.closest('.order-item-tracking-link');
                if (trackingLink) {
                    e.preventDefault();
                    orderStatus.textContent = 'Tracking ' + trackingLink.textContent.trim() + ' opens the carrier site (not in the prototype)';
                    return;
                }
                const copyBtn = e.target.closest('.plp-copy');
                if (copyBtn) {
                    const value = copyBtn.dataset.copy;
                    navigator.clipboard.writeText(value)
                        .then(function () { orderStatus.textContent = 'Copied ' + value; showCopied(copyBtn); })
                        .catch(function () { orderStatus.textContent = 'Copy failed'; });
                    return;
                }
                if (e.target.closest('#order_reorder')) {
                    e.stopPropagation();
                    orderDetailEl.querySelectorAll('.order-item').forEach(function (card) {
                        addOrderItemToCart(card, parseInt(card.dataset.qty, 10) || 1);
                    });
                    document.getElementById('cart').click();
                }
            });
        } // end if (orderDetailEl)

        // Shopping Cart page (cart.html, cart_B2B.html, cart_B2C.html). One row per mini cart line (PLP B2B card
        // styles, plus a delete column and a Comments field), newest first. The quantity pill, delete, trash at 1
        // and Comments all update the mini cart, which saves them. Clear Cart empties it. A change made somewhere
        // else (another tab's mini cart doesn't count) redraws the rows.
        const cartPageItems = document.getElementById('cart_items');
        if (cartPageItems) {
            const cartPageStatus = document.getElementById('cart_page_status');
            const guestCart = !!document.getElementById('header');  // guest header: no favorites
            let cartSelfChange = false;  // the page's own changes don't redraw (focus stays put)

            const esc = function (v) {
                return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
                    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
                });
            };
            // Placeholder text (Figma) when the item was added without a name line or description
            const LOREM_LINE = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit';
            const LOREM_DESC = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';

            // "$26.60 / each" -> { amount: 26.6, text: "26.60", unit: "each" }; anything else ("Request a Price") -> null
            function parseCartPrice(price) {
                const m = /^\$\s?([0-9,]+(?:\.[0-9]+)?)\s*(?:\/\s*(.+))?$/.exec(String(price || '').trim());
                return m ? { amount: parseFloat(m[1].replace(/,/g, '')), text: m[1], unit: m[2] || '' } : null;
            }
            const money = function (n) { return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' }).replace('$', '$ '); };
            // Unit price ("$ 26.60 / each", 16px) at the top of the price column
            function cartPriceHtml(price) {
                const p = parseCartPrice(price);
                if (!p) return '<p class="cart-item-price"><span class="cart-item-price-text">' + esc(price) + '</span></p>';
                return '<p class="cart-item-price"><span class="cart-item-price-amount">$ ' + esc(p.text) + '</span>' +
                    (p.unit ? '<span class="cart-item-price-unit">/ ' + esc(p.unit) + '</span>' : '') + '</p>';
            }
            // Line total ("$ 53.20", 20px) above the delete icon; none for items without a price
            function cartTotalHtml(price, qty) {
                const p = parseCartPrice(price);
                if (!p) return '';
                return '<p class="cart-item-total"><span class="pdp-visually-hidden">Item total </span>' +
                    '<span class="cart-item-total-value">' + money(p.amount * qty) + '</span></p>';
            }
            // Sample 8-digit BDI No. from the line's key, so it stays the same on every visit (prototype data)
            function sampleBdiNo(key) {
                let h = 0;
                String(key).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) % 90000000; });
                return String(10000000 + h);
            }
            const copyBtn = function (value, label) {
                return '<dd><button type="button" class="plp-icon-btn plp-copy" data-copy="' + esc(value) + '" aria-label="Copy ' + label + '">' +
                    '<img src="images/icons/plp/copy_group.svg" alt="" width="17" height="21"></button></dd>';
            };

            // Figma "Cart Item": heart over the image | brand + stock, title, name, description, BDI No., Mfr Part No. |
            // unit price, quantity, Buy Now | line total over delete; Comments under it all
            function cartRowHtml(item, n) {
                const title = item.name || item.sku;
                const url = item.url || '#';
                let stock = '';
                if (/in stock/i.test(item.stock)) {
                    stock = '<span class="plp-card-stock plp-card-stock--in">In Stock <img src="images/icons/plp/checkmark_filled_16.svg" alt="" width="16" height="16"></span>';
                } else if (/available/i.test(item.stock)) {
                    // Opens the availability modal, as on the PLP (script.js)
                    stock = '<span class="plp-card-stock"><button type="button" class="plp-stock-info-btn" aria-haspopup="dialog" aria-expanded="false" aria-controls="availability_modal" aria-label="Available to Order: lead time and sales offices">' +
                        '<span class="plp-stock-label">Available to Order</span><span class="plp-stock-icon"><img class="plp-card-attention" src="images/icons/plp/info_orange_16.svg" alt="" width="16" height="16"></span></button></span>';
                } else if (item.stock) {
                    stock = '<span class="plp-card-stock">' + esc(item.stock) + '</span>';
                }
                const heart = guestCart
                    ? '<div class="plp-fav-guest"><button type="button" class="plp-fav-btn plp-fav-btn--guest" aria-label="Add ' + esc(title) + ' to favorites" aria-describedby="cart_fav_tip_' + n + '" aria-expanded="false" aria-controls="cart_fav_tip_' + n + '">' +
                        '<img class="plp-fav-icon plp-fav-icon--off" src="images/icons/plp/heart_24.svg" alt="" width="24" height="24"></button>' +
                        '<span class="plp-fav-tip plp-fav-tip--text" id="cart_fav_tip_' + n + '" role="tooltip">Register to Save Favorites</span></div>'
                    : '<button type="button" class="plp-fav-btn plp-card-favorite" aria-pressed="false" aria-label="Add ' + esc(title) + ' to favorites" data-item="' + esc(title) + '">' +
                        '<img class="plp-fav-icon plp-fav-icon--off" src="images/icons/plp/heart_24.svg" alt="" width="24" height="24">' +
                        '<img class="plp-fav-icon plp-fav-icon--on" src="images/icons/plp/heart_filled_28.svg" alt="" width="24" height="24"></button>';
                // Items added without them (homepage cards, quotes): a sample BDI No. (the same one each time for that
                // line) and the title (Global SAP Number) as the Mfr Part No.
                const bdiNo = /^[0-9]+$/.test(item.sku) ? item.sku : sampleBdiNo(item.key);
                const mfrNo = item.mfr || title;
                const ids = '<div class="plp-card-id-row"><dt>BDI No.</dt><dd>' + esc(bdiNo) + '</dd>' + copyBtn(bdiNo, 'BDI number') + '</div>' +
                    '<div class="plp-card-id-row"><dt>Mfr Part No.</dt><dd>' + esc(mfrNo) + '</dd>' + copyBtn(mfrNo, 'manufacturer part number') + '</div>';
                return '<article class="plp-card plp-card--b2b cart-item" aria-labelledby="cart_item_title_' + n + '" data-key="' + esc(item.key) + '">' +
                    '<div class="plp-card-media"><div class="plp-card-actions">' + heart + '</div>' +
                        '<a href="' + esc(url) + '" class="plp-card-image-link" tabindex="-1" aria-hidden="true"><img class="plp-card-image" src="' + esc(item.image) + '" alt="' + esc(item.imageAlt) + '" width="128" height="128"></a></div>' +
                    '<div class="plp-card-details">' +
                        '<div class="plp-card-brand-row"><span class="plp-card-brand">' + esc(item.brand) + '</span>' + stock + '</div>' +
                        '<a href="' + esc(url) + '" class="plp-card-title" id="cart_item_title_' + n + '">' + esc(title) + '</a>' +
                        '<p class="plp-card-name">' + esc(item.line || LOREM_LINE) + '</p>' +
                        '<p class="plp-card-desc">' + esc(item.desc || LOREM_DESC) + '</p>' +
                        '<dl class="plp-card-ids plp-card-ids--grid">' + ids + '</dl></div>' +
                    '<div class="plp-card-buy cart-item-buy">' + cartPriceHtml(item.price) +
                        '<div class="cart-item-qty"></div>' +
                        '<button type="button" class="btn btn--secondary plp-add-to-cart cart-item-buy-now">Buy Now</button></div>' +
                    '<span class="cart-item-divider" aria-hidden="true"></span>' +
                    '<div class="cart-item-delete-col">' + cartTotalHtml(item.price, item.qty) +
                        '<button type="button" class="cart-item-delete" aria-label="Remove ' + esc(title) + ' from cart">' +
                        '<img src="images/icons/cart/delete_28.svg" alt="" width="28" height="28"></button></div>' +
                    '<div class="cart-item-comments"><input type="text" class="cart-item-comment" placeholder="Comments" aria-label="Comments for ' + esc(title) + '" maxlength="250" value="' + esc(item.comment) + '"></div>' +
                    '</article>';
            }

            // Cart Summary: placeholder X's for now (Figma); Checkout is off while the cart is empty
            function updateCartSummary() {
                const items = window.getMiniCartItems ? window.getMiniCartItems() : [];
                document.getElementById('cart_checkout').disabled = items.length === 0;
            }

            function renderCartRows() {
                updateCartSummary();
                const items = window.getMiniCartItems ? window.getMiniCartItems() : [];
                if (!items.length) {
                    cartPageItems.innerHTML = '<p class="cart-page-empty">Your cart is empty.</p>';
                    return;
                }
                cartPageItems.innerHTML = items.map(cartRowHtml).join('');
                cartPageItems.querySelectorAll('.cart-item').forEach(function (row, i) {
                    const pill = buildQtyPill(items[i].name || items[i].sku);
                    row.querySelector('.cart-item-qty').append(pill);
                    renderQtyPill(pill, items[i].qty);
                });
            }

            function setCartRowQty(row, qty) {
                cartSelfChange = true;
                if (window.setMiniCartQty) window.setMiniCartQty(row.dataset.key, qty);
                cartSelfChange = false;
                renderQtyPill(row.querySelector('.plp-qty'), qty);
                const total = row.querySelector('.cart-item-total-value');
                const item = (window.getMiniCartItems ? window.getMiniCartItems() : []).find(function (i) { return i.key === row.dataset.key; });
                const price = item && parseCartPrice(item.price);
                if (total && price) total.textContent = money(price.amount * qty);
            }
            // Delete, the trash at 1 or a typed 0: the row goes, focus moves to the next row (or Continue Shopping)
            function removeCartRow(row) {
                const name = row.querySelector('.plp-card-title').textContent.trim();
                const next = row.nextElementSibling || row.previousElementSibling;
                cartSelfChange = true;
                if (window.setMiniCartQty) window.setMiniCartQty(row.dataset.key, 0);
                cartSelfChange = false;
                row.remove();
                if (!cartPageItems.querySelector('.cart-item')) renderCartRows();
                cartPageStatus.textContent = name + ' removed from your cart';
                (next ? next.querySelector('.plp-card-title') : document.querySelector('.cart-page-links a')).focus();
            }

            cartPageItems.addEventListener('click', function (e) {
                const row = e.target.closest('.cart-item');
                if (!row) return;
                if (e.target.closest('.cart-item-delete')) { removeCartRow(row); return; }
                const qtyBtn = e.target.closest('.plp-qty-minus, .plp-qty-plus');
                if (qtyBtn) {
                    const qty = parseInt(row.querySelector('.plp-qty').dataset.qty, 10);
                    if (qtyBtn.classList.contains('plp-qty-plus')) {
                        setCartRowQty(row, qty + 1);
                        cartPageStatus.textContent = 'Quantity has been updated';
                    } else if (qty > 1) {
                        setCartRowQty(row, qty - 1);
                        cartPageStatus.textContent = 'Quantity has been updated';
                    } else {
                        removeCartRow(row);
                    }
                    return;
                }
                const favoriteBtn = e.target.closest('.plp-card-favorite');
                if (favoriteBtn) {
                    const on = favoriteBtn.getAttribute('aria-pressed') !== 'true';
                    favoriteBtn.setAttribute('aria-pressed', String(on));
                    const item = favoriteBtn.dataset.item;
                    favoriteBtn.setAttribute('aria-label', on ? 'Remove ' + item + ' from favorites' : 'Add ' + item + ' to favorites');
                    return;
                }
                const copy = e.target.closest('.plp-copy');
                if (copy) {
                    navigator.clipboard.writeText(copy.dataset.copy)
                        .then(function () { cartPageStatus.textContent = 'Copied ' + copy.dataset.copy; showCopied(copy); })
                        .catch(function () { cartPageStatus.textContent = 'Copy failed'; });
                    return;
                }
            });
            cartPageItems.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' && e.target.classList.contains('plp-qty-input')) e.target.blur();
            });
            cartPageItems.addEventListener('change', function (e) {
                if (!e.target.classList.contains('plp-qty-input')) return;
                const row = e.target.closest('.cart-item');
                const typed = e.target.value.trim();
                if (!/^[0-9]+$/.test(typed)) { e.target.value = row.querySelector('.plp-qty').dataset.qty; return; }
                if (parseInt(typed, 10) === 0) { removeCartRow(row); return; }
                setCartRowQty(row, parseInt(typed, 10));
                cartPageStatus.textContent = 'Quantity has been updated';
            });
            // Comments are saved as they're typed
            cartPageItems.addEventListener('input', function (e) {
                if (!e.target.classList.contains('cart-item-comment') || !window.setMiniCartComment) return;
                window.setMiniCartComment(e.target.closest('.cart-item').dataset.key, e.target.value);
            });

            document.getElementById('cart_clear').addEventListener('click', function () {
                if (window.clearMiniCart) window.clearMiniCart();
                cartPageStatus.textContent = 'Your cart has been cleared';
            });
            document.addEventListener('minicart:change', function () {
                if (cartSelfChange) updateCartSummary();
                else renderCartRows();
            });
            // The mini cart loads with the header; draw once its saved lines are back
            if (window.miniCartReady) renderCartRows();
            else document.addEventListener('minicart:ready', renderCartRows, { once: true });
        }

        // Load PLP filter (plp-filter.html): facet accordions, Show More, unit toggle
        const plpFilterEl = document.getElementById('plp_filter');
        if (plpFilterEl) {
        fetch('plp-filter.html')
            .then(response => response.text())
            .then(data => {
                plpFilterEl.innerHTML = data;

                // Has Customer Part No. / Contracted: signed-in (B2B-style header) pages only
                if (!headerEl || headerEl.id === 'header' || headerEl.id === 'header_china' || headerEl.id === 'header_mex') {
                    plpFilterEl.querySelectorAll('[data-b2b-only]').forEach(function (el) { el.remove(); });
                }

                plpFilterEl.querySelectorAll('.plp-facet-toggle').forEach(function (btn) {
                    btn.addEventListener('click', function () {
                        const open = this.getAttribute('aria-expanded') !== 'true';
                        this.setAttribute('aria-expanded', String(open));
                        document.getElementById(this.getAttribute('aria-controls')).hidden = !open;
                    });
                });

                plpFilterEl.querySelectorAll('.plp-show-more').forEach(function (btn) {
                    btn.addEventListener('click', function () {
                        const list = this.previousElementSibling;
                        const expanded = list.classList.toggle('is-expanded');
                        this.setAttribute('aria-expanded', String(expanded));
                        this.textContent = expanded ? 'Show Less' : 'Show More';
                    });
                });

                // Categories: clicking a category with subcategories drills into them. On the last
                // level (nothing below it) a click selects the category instead: it turns semibold and
                // the chevrons go away. Each category in the path gets a pill in the pill bar
                // (Category: Bearings, Category: Ball Bearings, ...); removing a pill goes back up to
                // the level it was picked from, and Reset Filters goes back to the top-level categories.
                let resetCategories = null;
                const SUBCATEGORIES = {
                    'Bearings': ['Ball Bearings (80,093)', 'Mounted Units & Inserts (188,511)', 'Plain Bearings (30,029)', 'Roller Bearings (105,380)'],
                    'Ball Bearings': ['Angular Contact Ball Bearings (10,692)', 'Miniature Precision Ball Bearings (123)', 'Precision Ball Bearings (19,932)',
                        'Self Aligning Ball Bearings (2,903)', 'Single Row Ball Bearings (34,142)', 'Thrust Ball Bearings (2,773)']
                };
                const categoryList = plpFilterEl.querySelector('.plp-category-list');
                if (categoryList) {
                    const categoriesFacet = categoryList.closest('.plp-facet');
                    const categoryTemplate = categoryList.querySelector('li');
                    const topCategories = Array.from(categoryList.children, function (li) { return li.cloneNode(true); });
                    const categoryShowMore = categoryList.nextElementSibling;
                    const hasShowMore = categoryShowMore && categoryShowMore.classList.contains('plp-show-more');
                    const categoryPath = [];   // e.g. ['Bearings', 'Ball Bearings']
                    let selectedCategory = null;   // last-level category picked on the current level

                    // Back to the top-level categories, Show More reset
                    function showTopCategories() {
                        categoryPath.length = 0;
                        selectedCategory = null;
                        categoryList.classList.remove('plp-category-list--leaf', 'is-expanded');
                        categoryList.replaceChildren(...topCategories.map(function (li) { return li.cloneNode(true); }));
                        categoryList.scrollTop = 0;
                        if (hasShowMore) {
                            categoryShowMore.hidden = false;
                            categoryShowMore.setAttribute('aria-expanded', 'false');
                            categoryShowMore.textContent = 'Show More';
                        }
                        renderCategoryPills();
                    }
                    resetCategories = showTopCategories;

                    function categoryName(label) {
                        return label.replace(/\s*\([\d,]+\)\s*$/, '');
                    }

                    function showSubcategories(name) {
                        const subs = SUBCATEGORIES[name];
                        selectedCategory = null;
                        categoryList.classList.remove('plp-category-list--leaf');
                        categoryList.replaceChildren(...subs.map(function (label) {
                            const li = categoryTemplate.cloneNode(true);
                            li.querySelector('span').textContent = label;
                            return li;
                        }));
                        // No Show More for subcategories: open the list far enough to show them all (up to 7)
                        categoryList.classList.toggle('is-expanded', subs.length > 5);
                        categoryList.scrollTop = 0;
                        if (hasShowMore) categoryShowMore.hidden = true;
                        renderCategoryPills();
                    }

                    // Category pills sit with the facet pills in the order they were applied: pills still on the
                    // category path stay where they are, ones that left it are removed, new levels go at the end
                    function renderCategoryPills() {
                        // A last-level category picked: nothing left to choose, so the Categories section hides
                        // until its pill is removed
                        categoriesFacet.hidden = !!selectedCategory;
                        if (!pillList) return;
                        const trail = selectedCategory ? categoryPath.concat(selectedCategory) : categoryPath;
                        pillList.querySelectorAll('.plp-pill--category').forEach(function (li) {
                            if (trail[li.dataset.level] !== li.dataset.category) li.remove();
                        });
                        trail.forEach(function (name, i) {
                            if (pillList.querySelector('.plp-pill--category[data-level="' + i + '"]')) return;
                            const pill = document.createElement('li');
                            pill.className = 'plp-pill plp-pill--category';
                            pill.dataset.level = i;
                            pill.dataset.category = name;
                            pill.innerHTML = '<span></span><button type="button" class="plp-pill-remove">' +
                                '<img src="images/icons/plp/close_24.svg" alt="" width="14" height="14"></button>';
                            pill.querySelector('span').textContent = 'Category: ' + name;
                            pill.querySelector('button').setAttribute('aria-label', 'Remove filter Category: ' + name);
                            pill.querySelector('button').addEventListener('click', function () {
                                if (i === categoryPath.length) {
                                    // The selected last-level category: unselect it, stay on its level
                                    selectedCategory = null;
                                    categoryList.classList.remove('plp-category-list--leaf');
                                    categoryList.querySelectorAll('.plp-category-link.is-selected').forEach(function (a) {
                                        a.classList.remove('is-selected');
                                    });
                                    renderCategoryPills();
                                } else if (i === 0) {
                                    showTopCategories();
                                } else {
                                    categoryPath.length = i;
                                    showSubcategories(categoryPath[i - 1]);
                                }
                            });
                            pillList.appendChild(pill);
                        });
                        updatePillBar();
                    }

                    categoryList.addEventListener('click', function (e) {
                        const link = e.target.closest('.plp-category-link');
                        if (!link) return;
                        const name = categoryName(link.querySelector('span').textContent);
                        if (SUBCATEGORIES[name]) {
                            e.preventDefault();
                            categoryPath.push(name);
                            showSubcategories(name);
                            return;
                        }
                        // Last level only: none of the categories shown here has subcategories
                        const level = categoryPath[categoryPath.length - 1];
                        if (!level || SUBCATEGORIES[level].some(function (label) { return SUBCATEGORIES[categoryName(label)]; })) return;
                        e.preventDefault();
                        selectedCategory = name;
                        categoryList.classList.add('plp-category-list--leaf');
                        categoryList.querySelectorAll('.plp-category-link').forEach(function (a) {
                            a.classList.toggle('is-selected', a === link);
                        });
                        renderCategoryPills();
                        // The link just clicked is now hidden: keyboard focus goes on to the next section
                        const nextToggle = categoriesFacet.nextElementSibling && categoriesFacet.nextElementSibling.querySelector('.plp-facet-toggle');
                        if (nextToggle) nextToggle.focus();
                    });
                }

                plpFilterEl.querySelectorAll('.plp-switch').forEach(function (sw) {
                    sw.addEventListener('click', function () {
                        const mm = this.getAttribute('aria-checked') !== 'true';
                        this.setAttribute('aria-checked', String(mm));
                        const labels = this.parentElement.querySelectorAll('.plp-unit-label');
                        labels[0].classList.toggle('is-active', !mm);
                        labels[1].classList.toggle('is-active', mm);

                        // Swap the facet's values (data-in / data-mm), and any pills already added for them
                        this.closest('.plp-facet').querySelectorAll('[data-mm]').forEach(function (span) {
                            span.textContent = mm ? span.dataset.mm : span.dataset.in;
                            const input = span.previousElementSibling;
                            if (!input || !input.pill) return;
                            const pillText = input.pill.querySelector('span');
                            const label = pillText.textContent.split(': ')[0];
                            const value = span.textContent.replace(/\s*\([\d,]+\)\s*$/, '');
                            pillText.textContent = label + ': ' + value;
                            input.pill.querySelector('button').setAttribute('aria-label', 'Remove filter ' + label + ': ' + value);
                        });
                    });
                });

                // Selected facets: move to the top of their list and add a pill under the
                // page title (#plp_pill_bar). Unchecking or removing the pill restores the order.
                const pillBar = document.getElementById('plp_pill_bar');
                const pillList = pillBar && pillBar.querySelector('.plp-pills');
                let selectCounter = 0;

                plpFilterEl.querySelectorAll('.plp-facet-list').forEach(function (list) {
                    Array.from(list.children).forEach(function (li, i) { li.dataset.order = i; });
                });

                function sortFacetList(list) {
                    const items = Array.from(list.children);
                    items.sort(function (a, b) {
                        const aSel = a.dataset.selected ? +a.dataset.selected : 0;
                        const bSel = b.dataset.selected ? +b.dataset.selected : 0;
                        if (aSel && bSel) return aSel - bSel;
                        if (aSel || bSel) return aSel ? -1 : 1;
                        return a.dataset.order - b.dataset.order;
                    });
                    items.forEach(function (li) { list.appendChild(li); });
                    list.scrollTop = 0;
                }

                // The bar keeps its space with no pills; only Reset Filters goes away
                // The panel's Reset Filters (slide-in panel only, CSS) shows only while there are pills
                function updatePillBar() {
                    if (pillBar) pillBar.classList.toggle('is-empty', pillList.children.length === 0);
                    const panelReset = plpFilterEl.querySelector('.plp-filter-reset');
                    if (panelReset && pillList) panelReset.hidden = pillList.children.length === 0;
                    updatePillScroll();
                }

                // Pill row overflowing (.is-scrollable): a mouse drag slides it sideways (touch already swipes).
                // A drag only starts past 5px, and the click that ends it is swallowed so it can't remove a pill.
                function updatePillScroll() {
                    if (pillList) pillList.classList.toggle('is-scrollable', pillList.scrollWidth > pillList.clientWidth);
                }
                if (pillList) {
                    let dragStartX = 0;
                    let dragStartScroll = 0;
                    let dragging = false;
                    let dragged = false;
                    new ResizeObserver(updatePillScroll).observe(pillList);

                    pillList.addEventListener('pointerdown', function (e) {
                        if (e.pointerType !== 'mouse' || e.button !== 0 || !pillList.classList.contains('is-scrollable')) return;
                        dragging = true;
                        dragged = false;
                        dragStartX = e.clientX;
                        dragStartScroll = pillList.scrollLeft;
                    });
                    pillList.addEventListener('pointermove', function (e) {
                        if (!dragging) return;
                        const dx = e.clientX - dragStartX;
                        if (!dragged) {
                            if (Math.abs(dx) < 5) return;
                            dragged = true;
                            pillList.setPointerCapture(e.pointerId);
                            pillList.classList.add('is-dragging');
                        }
                        pillList.scrollLeft = dragStartScroll - dx;
                    });
                    function endPillDrag() {
                        dragging = false;
                        pillList.classList.remove('is-dragging');
                    }
                    pillList.addEventListener('pointerup', endPillDrag);
                    pillList.addEventListener('pointercancel', endPillDrag);
                    pillList.addEventListener('click', function (e) {
                        if (!dragged) return;
                        e.stopPropagation();
                        e.preventDefault();
                        dragged = false;
                    }, true);
                }

                function addPill(input) {
                    if (!pillList) return;
                    const facet = input.closest('.plp-facet');
                    const label = facet.dataset.pillLabel || facet.querySelector('.plp-facet-toggle').textContent.trim();
                    const value = input.nextElementSibling.textContent.replace(/\s*\([\d,]+\)\s*$/, '');
                    const pill = document.createElement('li');
                    pill.className = 'plp-pill';
                    pill.innerHTML = '<span></span><button type="button" class="plp-pill-remove">' +
                        '<img src="images/icons/plp/close_24.svg" alt="" width="14" height="14"></button>';
                    pill.querySelector('span').textContent = label + ': ' + value;
                    pill.querySelector('button').setAttribute('aria-label', 'Remove filter ' + label + ': ' + value);
                    pill.querySelector('button').addEventListener('click', function () {
                        input.checked = false;
                        input.dispatchEvent(new Event('change', { bubbles: true }));
                    });
                    input.pill = pill;
                    pillList.appendChild(pill);
                }

                plpFilterEl.addEventListener('change', function (e) {
                    const input = e.target;
                    const li = input.closest('.plp-facet-list > li');
                    if (!li) return;
                    if (input.checked) {
                        li.dataset.selected = ++selectCounter;
                        addPill(input);
                    } else {
                        delete li.dataset.selected;
                        if (input.pill) { input.pill.remove(); input.pill = null; }
                    }
                    sortFacetList(li.parentElement);
                    updatePillBar();
                });

                // Reset Filters (pill bar, and under the filter's title): every facet, the top checkboxes
                // (In Stock, ...), the search boxes, and the categories back to the top level
                function resetFilters() {
                    plpFilterEl.querySelectorAll('.plp-facet-list input:checked').forEach(function (input) {
                        input.checked = false;
                        input.dispatchEvent(new Event('change', { bubbles: true }));
                    });
                    plpFilterEl.querySelectorAll('.plp-filter-top input[type="checkbox"]').forEach(function (input) {
                        input.checked = false;
                    });
                    plpFilterEl.querySelectorAll('.plp-input input').forEach(function (input) {
                        input.value = '';
                    });
                    if (resetCategories) resetCategories();
                }
                const resetBtn = document.getElementById('plp_reset_filters');
                if (resetBtn) resetBtn.addEventListener('click', resetFilters);
                // The panel's Reset Filters hides itself once the pills are gone: focus goes to In Stock
                plpFilterEl.querySelector('.plp-filter-reset').addEventListener('click', function () {
                    resetFilters();
                    const first = plpFilterEl.querySelector('.plp-filter-top input');
                    if (first) first.focus();
                });
            });
        } // end if (plpFilterEl)

        // PLP filter panel (LG and smaller): the "Filter" button opens the filter as a slide-in panel
        const plpFilterOpen = document.getElementById('plp_filter_open');
        if (plpFilterOpen && plpFilterEl) {
            const backdrop = document.getElementById('plp_filter_backdrop');

            function setFilterPanel(open) {
                plpFilterEl.classList.toggle('is-open', open);
                plpFilterOpen.setAttribute('aria-expanded', String(open));
                backdrop.hidden = !open;
                document.body.style.overflow = open ? 'hidden' : '';
                if (open) {
                    const closeBtn = plpFilterEl.querySelector('.plp-filter-close');
                    if (closeBtn) closeBtn.focus();
                } else {
                    plpFilterOpen.focus();
                }
            }

            plpFilterOpen.addEventListener('click', function () { setFilterPanel(true); });
            backdrop.addEventListener('click', function () { setFilterPanel(false); });
            plpFilterEl.addEventListener('click', function (e) {
                if (e.target.closest('.plp-filter-close')) setFilterPanel(false);
            });
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape' && plpFilterEl.classList.contains('is-open')) setFilterPanel(false);
            });
            // Back to desktop width: put the sidebar back
            window.matchMedia('(min-width: 1200px)').addEventListener('change', function (mq) {
                if (mq.matches && plpFilterEl.classList.contains('is-open')) {
                    plpFilterEl.classList.remove('is-open');
                    plpFilterOpen.setAttribute('aria-expanded', 'false');
                    backdrop.hidden = true;
                    document.body.style.overflow = '';
                }
            });
        } // end if (plpFilterOpen)

        // Load PLP cards: data-card picks the version (plp-card.html / plp-card-B2B.html),
        // data-count sets how many copies; {{n}} in the card keeps ids unique. data-alt-card
        // swaps another card in at the data-alt-at positions (plp_SS.html: crib items at 1,3;
        // plp_B2B.html: an "Available" item at 2).
        // The cards stay inside #plp_cards (.plp-card-grid), which lays them out 2-up at MD and SM.
        const plpCardsEl = document.getElementById('plp_cards');
        if (plpCardsEl) {
        const cardCount = parseInt(plpCardsEl.dataset.count, 10) || 1;
        const altAt = (plpCardsEl.dataset.altAt || '').split(',').map(Number);
        Promise.all([plpCardsEl.dataset.card || 'plp-card.html', plpCardsEl.dataset.altCard].map(function (file) {
            return file ? fetch(file).then(response => response.text()) : '';
        }))
            .then(([data, altData]) => {
                const cards = [];
                for (let n = 1; n <= cardCount; n++) {
                    cards.push((altData && altAt.includes(n) ? altData : data).replace(/\{\{n\}\}/g, n));
                }
                plpCardsEl.innerHTML = cards.join('<hr class="plp-divider">');
            });
        } // end if (plpCardsEl)

        // Prototype only (plp_B2B.html): the FSI switch shows the number in stock in place of the "In Stock"
        // checkmark (#plp.plp--fsi, _plp.scss). Off by default; the choice is remembered
        const plpFsiBox = document.getElementById('proto_plp_fsi');
        const plpFsiEl = document.getElementById('plp');
        if (plpFsiBox && plpFsiEl) {
            try { plpFsiBox.checked = localStorage.getItem('proto_plp_fsi') === '1'; } catch (err) { /* default: off */ }
            const applyPlpFsi = function () {
                plpFsiEl.classList.toggle('plp--fsi', plpFsiBox.checked);
                try { localStorage.setItem('proto_plp_fsi', plpFsiBox.checked ? '1' : '0'); } catch (err) { /* not saved */ }
            };
            plpFsiBox.addEventListener('change', applyPlpFsi);
            applyPlpFsi();
        }

        // Guest heart (plp-card.html, pdpcard.html): the "Register for an account" link shows on hover or focus, and on a
        // click/tap (touch has no hover). After a click it disappears 4 seconds later with no fade, even if the
        // pointer or focus is still there (.is-dismissed, cleared when they leave). Escape or a click
        // elsewhere closes it right away.
        function closeGuestFavTips(except) {
            document.querySelectorAll('.plp-fav-guest.is-open').forEach(function (wrap) {
                if (wrap === except) return;
                clearTimeout(wrap.tipTimer);
                wrap.classList.remove('is-open');
                wrap.querySelector('.plp-fav-btn--guest').setAttribute('aria-expanded', 'false');
            });
        }
        document.addEventListener('click', function (e) {
            const guestBtn = e.target instanceof Element && e.target.closest('.plp-fav-btn--guest');
            const wrap = guestBtn && guestBtn.closest('.plp-fav-guest');
            closeGuestFavTips(wrap);
            if (!wrap) return;
            clearTimeout(wrap.tipTimer);
            wrap.classList.remove('is-dismissed');
            wrap.classList.add('is-open');
            guestBtn.setAttribute('aria-expanded', 'true');
            wrap.tipTimer = setTimeout(function () {
                wrap.classList.remove('is-open');
                wrap.classList.add('is-dismissed');
                guestBtn.setAttribute('aria-expanded', 'false');
            }, 4000);
        });
        document.addEventListener('keydown', function (e) {
            if (e.key !== 'Escape' || !(e.target instanceof Element)) return;
            const wrap = e.target.closest('.plp-fav-guest');
            if (!wrap) return;
            closeGuestFavTips();
            wrap.classList.add('is-dismissed');  // hidden until focus or the pointer leaves
            wrap.querySelector('.plp-fav-btn--guest').focus();
        });
        ['focusout', 'mouseout'].forEach(function (type) {
            document.addEventListener(type, function (e) {
                const wrap = e.target instanceof Element && e.target.closest('.plp-fav-guest');
                if (wrap && !wrap.contains(e.relatedTarget)) wrap.classList.remove('is-dismissed');
            });
        });

        // PLP cards: favorites, copy (delegated, since cards load after this runs)
        const plpEl = document.getElementById('plp');
        if (plpEl) {
            const plpCopyStatus = plpEl.querySelector('.plp-copy-status');

            // Add To Cart -> quantity pill (buildQtyPill / renderQtyPill, shared with the PDP card).
            // Each card gets its own cart line (the sample cards share one part number).
            function showQtyPill(card, addBtn) {
                if (!card.dataset.cartKey) {
                    card.dataset.cartKey = card.querySelector('.plp-card-ids dd').textContent.trim() + '#' +
                        card.getAttribute('aria-labelledby');
                }
                const pill = buildQtyPill(card.querySelector('.plp-card-title').textContent.trim());
                addBtn.hidden = true;
                addBtn.after(pill);
                renderQtyPill(pill, 1);
                return pill;
            }

            // qty 0 removes the item and brings back the Add To Cart button
            function setCardQty(pill, qty) {
                const card = pill.closest('.plp-card');
                if (window.setMiniCartQty) window.setMiniCartQty(card.dataset.cartKey, qty);
                if (qty > 0) {
                    renderQtyPill(pill, qty);
                } else {
                    const addBtn = card.querySelector('.plp-add-to-cart.btn--primary');
                    addBtn.hidden = false;
                    pill.remove();
                    addBtn.focus();
                }
            }

            preparePageMessage();  // "Quantity has been updated" on each + of a card's quantity
            plpEl.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' && e.target.classList.contains('plp-qty-input')) e.target.blur();
            });
            plpEl.addEventListener('change', function (e) {
                if (!e.target.classList.contains('plp-qty-input')) return;
                const pill = e.target.closest('.plp-qty');
                const typed = e.target.value.trim();
                if (!/^\d+$/.test(typed)) {
                    e.target.value = pill.dataset.qty;  // not a whole number: put the old value back
                    return;
                }
                setCardQty(pill, parseInt(typed, 10));
            });
            plpEl.addEventListener('click', function (e) {
                const favoriteBtn = e.target.closest('.plp-card-favorite');
                if (favoriteBtn) {
                    const on = favoriteBtn.getAttribute('aria-pressed') !== 'true';
                    favoriteBtn.setAttribute('aria-pressed', String(on));
                    const item = favoriteBtn.dataset.item;
                    favoriteBtn.setAttribute('aria-label', on ? 'Remove ' + item + ' from favorites' : 'Add ' + item + ' to favorites');
                    return;
                }
                const addBtn = e.target.closest('.plp-add-to-cart.btn--primary');
                if (addBtn && window.addToMiniCart) {
                    e.stopPropagation();
                    const card = addBtn.closest('.plp-card');
                    const unit = card.querySelector('.plp-price-uom, .plp-price-unit');
                    const image = card.querySelector('.plp-card-image');
                    const pill = showQtyPill(card, addBtn);
                    window.addToMiniCart(Object.assign(readCardDetails(card), {
                        key: card.dataset.cartKey,
                        sku: card.querySelector('.plp-card-ids dd').textContent.trim(),
                        brand: card.querySelector('.plp-card-brand').textContent.trim(),
                        name: card.querySelector('.plp-card-title').textContent.trim(),
                        price: card.querySelector('.plp-price-amount').textContent.replace(/\$\s+(?=\d)/, '$').trim() +
                            ' / ' + unit.textContent.replace('/', '').trim(),
                        image: image.getAttribute('src'),
                        imageAlt: image.alt,
                        addedTitle: addBtn.dataset.addedTitle
                    }), pill.querySelector('.plp-qty-input'));
                    if (window.getMiniCartQty) renderQtyPill(pill, window.getMiniCartQty(card.dataset.cartKey));
                    return;
                }

                const qtyBtn = e.target.closest('.plp-qty-minus, .plp-qty-plus');
                if (qtyBtn) {
                    const pill = qtyBtn.closest('.plp-qty');
                    const step = qtyBtn.classList.contains('plp-qty-plus') ? 1 : -1;
                    setCardQty(pill, parseInt(pill.dataset.qty, 10) + step);
                    if (step > 0) showPageMessage('Quantity has been updated', false, true);
                    return;
                }
                const copyBtn = e.target.closest('.plp-copy');
                if (copyBtn) {
                    const value = copyBtn.dataset.copy;
                    navigator.clipboard.writeText(value)
                        .then(() => { plpCopyStatus.textContent = 'Copied ' + value; showCopied(copyBtn); })
                        .catch(() => plpCopyStatus.textContent = 'Copy failed');
                }
            });
        } // end if (plpEl)

        // Compare modal (compare-modal.html): checking a card's Compare box adds it to a bar
        // fixed to the bottom of the screen (image + Global SAP Number). Up to 10 items.
        const compareEl = document.getElementById('compare_modal');
        if (compareEl && plpEl) {
            const COMPARE_MAX = 10;
            const compareSelected = [];  // { key, input, image, imageAlt, sapNumber, href }
            let comparePanel = null;

            function compareInputs() {
                return plpEl.querySelectorAll('.plp-card-actions input[type="checkbox"]');
            }

            function renderCompare() {
                const full = compareSelected.length >= COMPARE_MAX;
                compareInputs().forEach(function (input) {
                    input.disabled = full && !input.checked;
                    input.closest('label').title = input.disabled ? 'You can compare up to ' + COMPARE_MAX + ' items' : '';
                });
                if (!comparePanel) return;

                const list = comparePanel.querySelector('.compare-items');
                const template = document.getElementById('compare_card_template').content.querySelector('.compare-card');
                list.replaceChildren();
                compareSelected.forEach(function (item) {
                    const card = template.cloneNode(true);
                    card.dataset.key = item.key;
                    const img = card.querySelector('.compare-card-img');
                    img.src = item.image;
                    img.alt = item.imageAlt;
                    const link = card.querySelector('.compare-card-link');
                    link.textContent = item.sapNumber;
                    link.href = item.href;
                    card.querySelector('.compare-card-remove').setAttribute('aria-label', 'Remove ' + item.sapNumber + ' from compare');
                    list.appendChild(card);
                });

                const n = compareSelected.length;
                comparePanel.querySelector('.compare-count-number').textContent = n;
                comparePanel.querySelector('.compare-count-label').textContent = n === 1 ? 'item selected' : 'items selected';
                comparePanel.querySelector('.compare-count-max').hidden = !full;
                comparePanel.hidden = n === 0;
                // keep the page's bottom content reachable above the fixed bar
                document.body.style.paddingBottom = n ? comparePanel.offsetHeight + 32 + 'px' : '';
                updateCompareScroll();
            }

            function updateCompareScroll() {
                const list = comparePanel.querySelector('.compare-items');
                comparePanel.querySelector('.compare-scroll--prev').hidden = list.scrollLeft <= 0;
                comparePanel.querySelector('.compare-scroll--next').hidden =
                    list.scrollLeft + list.clientWidth >= list.scrollWidth - 1;
            }

            plpEl.addEventListener('change', function (e) {
                const input = e.target;
                if (!input.matches('.plp-card-actions input[type="checkbox"]')) return;
                const card = input.closest('.plp-card');
                const key = card.getAttribute('aria-labelledby');
                const i = compareSelected.findIndex(function (item) { return item.key === key; });
                if (input.checked && i === -1) {
                    if (compareSelected.length >= COMPARE_MAX) {
                        input.checked = false;
                        return;
                    }
                    const image = card.querySelector('.plp-card-image');
                    const title = card.querySelector('.plp-card-title');
                    compareSelected.push({
                        key: key,
                        input: input,
                        image: image.getAttribute('src'),
                        imageAlt: image.alt,
                        sapNumber: title.textContent.trim(),
                        href: title.getAttribute('href')
                    });
                } else if (!input.checked && i !== -1) {
                    compareSelected.splice(i, 1);
                }
                renderCompare();
                if (input.checked && comparePanel) {
                    const list = comparePanel.querySelector('.compare-items');
                    list.scrollLeft = list.scrollWidth;  // show the newest item
                    updateCompareScroll();
                }
            });

            fetch('compare-modal.html')
                .then(response => response.text())
                .then(data => {
                    compareEl.innerHTML = data;
                    comparePanel = document.getElementById('compare_modal_panel');
                    const list = comparePanel.querySelector('.compare-items');
                    const toggle = comparePanel.querySelector('.compare-toggle');

                    toggle.addEventListener('click', function () {
                        const open = !comparePanel.classList.contains('is-open');
                        comparePanel.classList.toggle('is-open', open);
                        this.setAttribute('aria-expanded', String(open));
                        this.setAttribute('aria-label', open ? 'Hide compare items' : 'Show compare items');
                        document.getElementById('compare_items_area').hidden = !open;
                        renderCompare();
                    });

                    comparePanel.querySelector('.compare-scroll--prev').addEventListener('click', function () {
                        list.scrollBy({ left: -116, behavior: 'smooth' });
                    });
                    comparePanel.querySelector('.compare-scroll--next').addEventListener('click', function () {
                        list.scrollBy({ left: 116, behavior: 'smooth' });
                    });
                    list.addEventListener('scroll', updateCompareScroll);

                    // Remove (x) unchecks the card's Compare box, which updates the bar
                    list.addEventListener('click', function (e) {
                        const remove = e.target.closest('.compare-card-remove');
                        if (!remove) return;
                        const item = compareSelected.find(function (it) { return it.key === remove.closest('.compare-card').dataset.key; });
                        item.input.checked = false;
                        item.input.dispatchEvent(new Event('change', { bubbles: true }));
                    });

                    renderCompare();
                });
        } // end if (compareEl)

        // Buy Now modal (buy-now-modal.html): any Buy Now button (B2B and SmartSUPPLY PDP and PLP cards) opens it,
        // centered over a BDI Blue lightbox. Loaded the first time it's needed. The X, Escape or a click on the
        // lightbox closes it. Prototype: Edit, Review and the links don't go anywhere yet; Place Order needs a PO
        // (the browser asks for it) and then just closes the modal.
        let buyNowReady;
        document.addEventListener('click', function (e) {
            if (!e.target.closest('.pdp-card-add.btn--secondary, .plp-add-to-cart.btn--secondary')) return;
            buyNowReady = buyNowReady || fetch('buy-now-modal.html')
                .then(response => response.text())
                .then(data => {
                    document.body.insertAdjacentHTML('beforeend', data);
                    const modal = document.getElementById('buy_now_modal');
                    modal.querySelector('.buy-now-close').addEventListener('click', function () { modal.close(); });
                    // A click on the lightbox lands on the dialog itself; only close if it's outside the white box
                    modal.addEventListener('click', function (e) {
                        if (e.target !== modal) return;
                        const r = modal.getBoundingClientRect();
                        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
                    });

                    // Quantity: the PLP stepper; it doesn't go below 1 here
                    const qtySlot = modal.querySelector('.buy-now-qty');
                    const pill = buildQtyPill(qtySlot.dataset.item);
                    qtySlot.append(pill);
                    renderQtyPill(pill, parseInt(qtySlot.dataset.qty, 10));
                    pill.addEventListener('click', function (e) {
                        const qtyBtn = e.target.closest('.plp-qty-minus, .plp-qty-plus');
                        if (!qtyBtn) return;
                        const step = qtyBtn.classList.contains('plp-qty-plus') ? 1 : -1;
                        renderQtyPill(pill, Math.max(1, parseInt(pill.dataset.qty, 10) + step));
                    });
                    pill.querySelector('.plp-qty-input').addEventListener('change', function () {
                        renderQtyPill(pill, Math.max(1, parseInt(this.value, 10) || 1));
                    });
                    return modal;
                });
            buyNowReady.then(modal => modal.showModal());
        });

        // Add Your Part Number modal (cust-no-modal.html): the plus after the Cust No. on a plp_B2B.html card, or
        // "Add Cust No" on the pdp_B2B.html card, opens it for that card's item, centered over a BDI Blue lightbox.
        // Loaded the first time it's needed. Step 1: type the number, Submit (it can't be blank).
        // Step 2: confirm. Save adds the number to the card's Cust No. list (prototype only; nothing is sent);
        // Cancel, the X, Escape or a click on the lightbox closes it without adding.
        let custNoReady;
        let custNoCard = null;   // the card that opened the modal
        let custNoValue = '';

        // Item details and Cust No. numbers from a PLP or PDP card
        function readCustNoItem(card) {
            const text = function (sel) { const el = card.querySelector(sel); return el ? el.textContent.trim() : ''; };
            const isPlp = card.classList.contains('plp-card');
            const copies = card.querySelectorAll(isPlp ? '.plp-card-ids .plp-copy' : '.pdp-card-copy');
            const custEls = isPlp ? card.querySelectorAll('.plp-card-cust-nos > span') :
                card.querySelectorAll('.pdp-card-cust-values .pdp-card-id-value');
            const titleEl = card.querySelector(isPlp ? '.plp-card-title' : '.pdp-card-title');
            return {
                brand: text(isPlp ? '.plp-card-brand' : '.pdp-card-brand'),
                title: titleEl ? titleEl.textContent.trim() : '',
                href: isPlp && titleEl ? titleEl.getAttribute('href') : location.pathname.split('/').pop() + location.search,
                name: text(isPlp ? '.plp-card-name' : '.pdp-card-name'),
                bdi: copies[0] ? copies[0].dataset.copy : '',
                mfr: copies[1] ? copies[1].dataset.copy : '',
                custNos: Array.from(custEls).map(el => el.textContent.trim().replace(/;$/, '')).filter(Boolean)
            };
        }

        // Saved: the new number goes at the end of the card's list (the PLP plus stays after it)
        function addCustNoToCard(card, value) {
            const plpList = card.querySelector('.plp-card-cust-nos');
            if (plpList) {
                const last = plpList.querySelector('.plp-card-cust-last');
                const lastText = last.firstChild;
                const prev = document.createElement('span');
                prev.textContent = lastText.textContent.trim() + ';';
                plpList.insertBefore(prev, last);
                plpList.insertBefore(document.createTextNode(' '), last);
                lastText.textContent = value;
                return;
            }
            const pdpList = card.querySelector('.pdp-card-cust-values');
            if (pdpList) {
                const values = pdpList.querySelectorAll('.pdp-card-id-value');
                if (values.length) values[values.length - 1].textContent += ';';
                const span = document.createElement('span');
                span.className = 'pdp-card-id-value';
                span.textContent = value;
                pdpList.append(' ', span);
            }
        }

        document.addEventListener('click', function (e) {
            const opener = e.target.closest('.plp-card-cust-add, .pdp-card-cust-add');
            const card = opener && opener.closest('.plp-card, .pdp-card');
            if (!card) return;
            custNoReady = custNoReady || fetch('cust-no-modal.html')
                .then(response => response.text())
                .then(data => {
                    document.body.insertAdjacentHTML('beforeend', data);
                    const modal = document.getElementById('cust_no_modal');
                    const stepEnter = document.getElementById('cust_no_step_enter');
                    const stepConfirm = document.getElementById('cust_no_step_confirm');
                    const copyStatus = document.getElementById('cust_no_copy_status');

                    modal.querySelector('.cust-no-close').addEventListener('click', function () { modal.close(); });
                    document.getElementById('cust_no_cancel').addEventListener('click', function () { modal.close(); });
                    // A click on the lightbox lands on the dialog itself; only close if it's outside the white box
                    modal.addEventListener('click', function (e) {
                        if (e.target === modal) {
                            const r = modal.getBoundingClientRect();
                            if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
                            return;
                        }
                        const copyBtn = e.target.closest('.plp-copy');
                        if (copyBtn) {
                            navigator.clipboard.writeText(copyBtn.dataset.copy)
                                .then(() => { copyStatus.textContent = 'Copied ' + copyBtn.dataset.copy; showCopied(copyBtn); })
                                .catch(() => copyStatus.textContent = 'Copy failed');
                        }
                    });
                    // Submit -> confirm
                    stepEnter.addEventListener('submit', function (e) {
                        e.preventDefault();
                        custNoValue = document.getElementById('cust_no_input').value.trim();
                        if (!custNoValue) return;
                        document.getElementById('cust_no_new').textContent = custNoValue;
                        stepEnter.hidden = true;
                        stepConfirm.hidden = false;
                        document.getElementById('cust_no_message').focus();
                    });
                    document.getElementById('cust_no_save').addEventListener('click', function () {
                        addCustNoToCard(custNoCard, custNoValue);
                        modal.close();
                        showPageMessage('Customer part number ' + custNoValue + ' has been added', false, true);
                    });
                    return modal;
                });
            custNoReady.then(modal => {
                custNoCard = card;
                const item = readCustNoItem(card);
                document.getElementById('cust_no_brand').textContent = item.brand;
                const title = document.getElementById('cust_no_item_title');
                title.textContent = item.title;
                title.setAttribute('href', item.href);
                document.getElementById('cust_no_name').textContent = item.name;
                document.getElementById('cust_no_bdi').textContent = item.bdi;
                document.getElementById('cust_no_bdi_copy').dataset.copy = item.bdi;
                document.getElementById('cust_no_mfr').textContent = item.mfr;
                document.getElementById('cust_no_mfr_copy').dataset.copy = item.mfr;
                // One span per number so the list wraps between numbers
                const current = document.getElementById('cust_no_current');
                current.replaceChildren();
                item.custNos.forEach(function (custNo, i) {
                    const span = document.createElement('span');
                    span.textContent = custNo + (i < item.custNos.length - 1 ? ';' : '');
                    if (i) current.append(' ');
                    current.append(span);
                });
                if (!item.custNos.length) current.textContent = '—';
                // Always starts at step 1 with an empty field
                const input = document.getElementById('cust_no_input');
                input.value = '';
                document.getElementById('cust_no_step_enter').hidden = false;
                document.getElementById('cust_no_step_confirm').hidden = true;
                modal.showModal();
                input.focus();
            });
        });

        // Availability modal (availability-modal.html): the info icon next to "Available" on a
        // PLP card, the PDP card (pdp.html) or a PDP Alternatives row opens the lead-time note under the icon.
        // Locate Sales Office shows the nearest offices. Closes on a click outside, Escape, or a second click on the icon.
        // On the PDP, #main holds both the card and the Alternatives table.
        // data-avail-modal swaps in another version (plp_B2B.html: Contact Your Sales Office, no zip code).
        const availScopeEl = plpEl || (pdpcardEl && document.getElementById('main')) || document.getElementById('cart_page') ||
            document.getElementById('order_detail');
        if (availScopeEl) {
            let availModal = null;
            let availBtn = null;   // icon that opened the modal

            fetch(availScopeEl.dataset.availModal || 'availability-modal.html')
                .then(response => response.text())
                .then(data => {
                    document.body.insertAdjacentHTML('beforeend', data);
                    availModal = document.getElementById('availability_modal');
                    const availForm = document.getElementById('availability_modal_form');
                    if (availForm) availForm.addEventListener('submit', function (e) {
                        e.preventDefault();
                        const offices = document.getElementById('availability_modal_offices');
                        offices.hidden = false;
                        offices.scrollTop = 0;
                        placeAvailModal();
                    });
                });

            // Under the icon, right edges lined up; kept on screen with a 16px margin. "Available to Order" (left end
            // of the guest PDP's gray bar) lines up left edges instead, so the modal doesn't cover the image.
            function placeAvailModal() {
                const r = availBtn.getBoundingClientRect();
                const width = availModal.offsetWidth;
                const anchor = availBtn.classList.contains('pdp-card-avail-order') ? r.left : r.right - width;
                const left = Math.max(16, Math.min(anchor, document.documentElement.clientWidth - width - 16));
                availModal.style.top = (r.bottom + window.scrollY + 4) + 'px';
                availModal.style.left = (left + window.scrollX) + 'px';
            }

            function closeAvailModal(returnFocus) {
                if (!availModal || availModal.hidden) return;
                availModal.hidden = true;
                availBtn.setAttribute('aria-expanded', 'false');
                if (returnFocus) availBtn.focus();
            }

            availScopeEl.addEventListener('click', function (e) {
                const btn = e.target.closest('.plp-stock-info-btn, .pdp-card-info-btn, .pdp-card-avail-order, .pdp-alt-info-btn');
                if (!btn || !availModal) return;
                e.stopPropagation();
                const reopen = availModal.hidden || btn !== availBtn;
                closeAvailModal(false);
                if (!reopen) return;
                availBtn = btn;
                const offices = document.getElementById('availability_modal_offices');
                if (offices) offices.hidden = true;
                availModal.hidden = false;
                btn.setAttribute('aria-expanded', 'true');
                placeAvailModal();
                // Zip code field, or the Contact Your Sales Office link in the B2B version
                availModal.querySelector('input, a').focus();
            });

            document.addEventListener('click', function (e) {
                if (availModal && !availModal.hidden && !e.target.closest('#availability_modal')) closeAvailModal(false);
            });
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape') closeAvailModal(true);
            });
            // Resizing (including a scrollbar appearing when the office list opens) keeps it under the icon
            window.addEventListener('resize', function () {
                if (availModal && !availModal.hidden) placeAvailModal();
            });
        } // end if (availScopeEl)


// Assisted Service Mode (ASM), Figma "ASM" (DS - Pattern Lib 1); markup in asm.html, styles in _asm.scss.
// On the employee home (index_EMP.html) it opens from "Sign into Customer Account" (pre-header or hero) and is
// hidden on every page load until then. The employee picks a company, then one of its customer logins; that starts
// the session and goes to the customer's Action Center (action_center.html). Smart Supply pages show the bar,
// active and locked, for as long as the session lasts: the timer counts down from 30:00 (Reset Timer starts it
// over); at 0:00 or End Session the session ends and the employee is back on index_EMP.html. The session is kept
// for this browser tab (sessionStorage). Sample companies and logins below, not live SAP data.

// The current session ({ company: { name, account }, customer, endsAt }), or null
function readAsmSession() {
    try {
        const session = JSON.parse(sessionStorage.getItem('bdi_asm') || 'null');
        return session && session.company && session.customer && session.endsAt > Date.now() ? session : null;
    } catch (e) { return null; }
}
function saveAsmSession(session) {
    try {
        if (session) sessionStorage.setItem('bdi_asm', JSON.stringify(session));
        else sessionStorage.removeItem('bdi_asm');
    } catch (e) { /* not kept: the next page starts without a session */ }
}
// Called once the header is in the page: puts the bar above it where it belongs
function loadAsm(headerEl) {
    const employee = headerEl.id === 'header_EMP';
    if (employee) saveAsmSession(null);  // the employee home always starts with no customer session
    else if (headerEl.id !== 'header_SS' || !readAsmSession()) return;
    fetch('asm.html')
        .then(response => response.text())
        .then(function (html) {
            headerEl.insertAdjacentHTML('afterbegin', html);
            initAsm(employee);
        });
}

function initAsm(employee) {
    const asm = document.getElementById('asm');
    const companyInput = document.getElementById('asm_company');
    const companyField = document.getElementById('asm_company_field');
    const companyList = document.getElementById('asm_company_list');
    const customerInput = document.getElementById('asm_customer');
    const customerField = document.getElementById('asm_customer_field');
    const customerList = document.getElementById('asm_customer_list');
    const timerEl = document.getElementById('asm_timer');
    const statusEl = document.getElementById('asm_status');
    const accountName = document.getElementById('account_name');
    const scopeRadios = Array.from(asm.querySelectorAll('input[name="asm_scope"]'));
    const SESSION_MS = 30 * 60 * 1000;

    // name, account, branch, city, program, one of "My Companies" (mine). Mock account numbers; mock cities except
    // Stark Industrial Inc (its public location).
    const companies = [
        ['Stark Compression LLC', '0001031742', '1026', 'Fort Wayne, IN', 'My Companies', true],
        ['Stark County Sewer Dept', '0001058213', '1009', 'Dayton, OH', 'My Companies', true],
        ['Stark Industrial Inc', '0001046690', '1009', 'North Canton, OH', 'All Companies', false],
        ['Stark Industries', '0001063118', '1001', 'New York, NY', 'My Companies', true],
        ['Stark Pavement Corp', '0001072385', '1067', 'Louisville, KY', 'My Companies', true]
    ];
    // name, email, role, last sign-in
    const logins = [
        ['Steve Rogers', 'srogers@avengers.com', 'admin', '11/24/2026'],
        ['Tony Stark', 'tstark@avengers.com', 'admin', '11/20/2026'],
        ['Thor Odinson', 'todinson@avengers.com', '', '10/30/2026'],
        ['Nick Fury', 'nfury@avengers.com', 'admin', '11/12/2026'],
        ['Natasha Romanoff', 'nromanoff@avengers.com', '', '09/18/2026'],
        ['BDI Admin', 'admin@bdiworldwide.com', 'approver, admin', '11/30/2026']
    ];

    let state = { open: false, company: null, customer: null, endsAt: 0 };
    let tick = null;

    // ---- Timer
    const showTime = function () {
        const left = Math.max(0, state.endsAt - Date.now());
        const secs = Math.ceil(left / 1000);
        timerEl.textContent = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0');
        if (left <= 0) endSession('Assisted Service Mode timed out');
    };
    const startTimer = function (reset) {
        if (reset || !state.endsAt) state.endsAt = Date.now() + SESSION_MS;
        if (!employee) saveAsmSession({ company: state.company, customer: state.customer, endsAt: state.endsAt });
        clearInterval(tick);
        tick = setInterval(showTime, 1000);
        showTime();
    };

    // ---- Lists
    const openList = function (input, list, open) {
        list.hidden = !open;
        input.setAttribute('aria-expanded', String(open));
    };
    const cell = function (cls, text) {
        const span = document.createElement('span');
        span.className = cls;
        span.textContent = text;
        return span;
    };
    const renderCompanies = function () {
        const q = companyInput.value.trim().toLowerCase();
        const all = scopeRadios.find(function (r) { return r.checked; }).value === 'all';
        const matches = companies.filter(function (c) {
            return (all || c[5]) && (!q || c[0].toLowerCase().includes(q) || c[1].includes(q));
        });
        companyList.innerHTML = '';
        matches.forEach(function (c) {
            const li = document.createElement('li');
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'asm-option';
            btn.dataset.account = c[1];
            btn.setAttribute('aria-label', c[0] + ', account ' + c[1] + ', branch ' + c[2] + ', ' + c[3] + ', ' + c[4]);
            btn.append(cell('asm-option-name', c[0]), cell('asm-option-account', c[1]), cell('asm-option-branch', c[2]),
                cell('asm-option-city', c[3]), cell('asm-option-source', c[4]));
            li.append(btn);
            companyList.append(li);
        });
        if (!matches.length) {
            const li = document.createElement('li');
            li.className = 'asm-list-empty';
            li.textContent = all ? 'No companies found' : 'No companies found in My Companies. Try All Companies.';
            companyList.append(li);
        }
        statusEl.textContent = matches.length + (matches.length === 1 ? ' company' : ' companies') + ' found';
    };
    const renderLogins = function () {
        const q = customerInput.value.trim().toLowerCase();
        customerList.innerHTML = '';
        logins.filter(function (l) { return !q || l[0].toLowerCase().includes(q) || l[1].includes(q); }).forEach(function (l) {
            const li = document.createElement('li');
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'asm-option asm-option--login';
            btn.dataset.name = l[0];
            btn.setAttribute('aria-label', l[0] + ', ' + l[1] + (l[2] ? ', ' + l[2] : '') + ', last signed in ' + l[3]);
            btn.append(cell('asm-option-name', l[0]), cell('asm-option-email', l[1]), cell('asm-option-role', l[2]), cell('asm-option-date', l[3]));
            li.append(btn);
            customerList.append(li);
        });
        // New logins for this company (no flow yet: the Register page)
        const create = document.createElement('li');
        create.className = 'asm-list-create';
        create.innerHTML = '<a class="asm-link" href="register.html">Create New Customer</a>';
        customerList.append(create);
    };

    // ---- State -> the bar
    const render = function () {
        asm.hidden = !state.open;
        const active = !!(state.company && state.customer);
        asm.classList.toggle('is-active', active);
        companyInput.value = state.company ? state.company.name : companyInput.value;
        companyInput.disabled = active;
        customerInput.disabled = !state.company || active;
        customerInput.value = state.customer || (state.company ? customerInput.value : '');
        customerField.classList.toggle('is-filled', !!customerInput.value);
        scopeRadios.forEach(function (r) { r.disabled = active; });
        if (accountName && active) accountName.textContent = state.company.name;  // Smart Supply pages: the customer
        if (!state.open) { openList(companyInput, companyList, false); openList(customerInput, customerList, false); }
    };
    const openAsm = function () {
        if (!state.open) {
            state = { open: true, company: null, customer: null, endsAt: 0 };
            companyInput.value = '';
            customerInput.value = '';
        }
        render();
        startTimer(false);
        asm.scrollIntoView({ block: 'start' });
        if (!companyInput.disabled) companyInput.focus();
    };
    function endSession(message) {
        clearInterval(tick);
        if (!employee) {
            saveAsmSession(null);
            window.location.href = 'index_EMP.html';
            return;
        }
        state = { open: false, company: null, customer: null, endsAt: 0 };
        companyInput.value = '';
        customerInput.value = '';
        render();
        // Back to an opener: the pre-header link, or the hero button where the pre-header is hidden (MD and smaller)
        const opener = Array.from(document.querySelectorAll('[data-asm-open]')).find(function (el) { return el.offsetParent; });
        if (opener) opener.focus();
        statusEl.textContent = message || 'Assisted Service Mode ended';
    }

    // ---- Events
    document.addEventListener('click', function (e) {
        if (!(e.target instanceof Element)) return;
        if (employee && e.target.closest('[data-asm-open]')) { e.preventDefault(); openAsm(); return; }
        // A click outside a field closes its list (unless that click just moved focus into the field: picking a
        // company focuses Customer ID and opens its list)
        if (!e.target.closest('#asm_company_field') && document.activeElement !== companyInput) openList(companyInput, companyList, false);
        if (!e.target.closest('#asm_customer_field') && document.activeElement !== customerInput) openList(customerInput, customerList, false);
    });
    document.getElementById('asm_end').addEventListener('click', function () { endSession(); });
    document.getElementById('asm_reset_timer').addEventListener('click', function () {
        startTimer(true);
        statusEl.textContent = 'Session timer reset to 30 minutes';
    });

    // The company list opens on a click in the field (or typing, or Down), not just because the field has focus:
    // opening the bar puts the cursor here without opening it
    companyInput.addEventListener('click', function () { renderCompanies(); openList(companyInput, companyList, true); });
    companyInput.addEventListener('input', function () {
        // Changing the company drops the chosen one and its login
        state.company = null;
        state.customer = null;
        customerInput.value = '';
        render();
        renderCompanies();
        openList(companyInput, companyList, true);
    });
    // My Companies / All Companies: refreshes the list if it's open
    scopeRadios.forEach(function (r) {
        r.addEventListener('change', function () {
            if (!companyList.hidden) renderCompanies();
        });
    });
    companyList.addEventListener('click', function (e) {
        const opt = e.target.closest('.asm-option');
        if (!opt) return;
        const c = companies.find(function (x) { return x[1] === opt.dataset.account; });
        state.company = { name: c[0], account: c[1] };
        state.customer = null;
        openList(companyInput, companyList, false);
        render();
        customerInput.focus();
    });

    customerInput.addEventListener('focus', function () { renderLogins(); openList(customerInput, customerList, true); });
    customerInput.addEventListener('input', function () {
        customerField.classList.toggle('is-filled', !!customerInput.value);
        renderLogins();
        openList(customerInput, customerList, true);
    });
    customerList.addEventListener('click', function (e) {
        const opt = e.target.closest('.asm-option');
        if (!opt) return;
        state.customer = opt.dataset.name;
        openList(customerInput, customerList, false);
        render();
        statusEl.textContent = 'Signed in to ' + state.company.name + ' as ' + state.customer;
        // The session goes on in the customer's Smart Supply site, starting at its Action Center
        saveAsmSession({ company: state.company, customer: state.customer, endsAt: state.endsAt });
        window.location.href = 'action_center.html';
    });

    // Keyboard: Down from a field goes into its list; Up/Down move; Escape closes and returns to the field
    [[companyInput, companyList], [customerInput, customerList]].forEach(function (pair) {
        const input = pair[0];
        const list = pair[1];
        const items = function () { return Array.from(list.querySelectorAll('.asm-option, .asm-list-create a')); };
        input.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown' && list.hidden && input === companyInput) {  // Down opens the closed company list
                e.preventDefault();
                renderCompanies();
                openList(companyInput, companyList, true);
                return;
            }
            if (e.key === 'ArrowDown' && !list.hidden && items().length) { e.preventDefault(); items()[0].focus(); }
            if (e.key === 'Escape') openList(input, list, false);
        });
        list.addEventListener('keydown', function (e) {
            const all = items();
            const i = all.indexOf(document.activeElement);
            if (e.key === 'ArrowDown') { e.preventDefault(); if (i < all.length - 1) all[i + 1].focus(); }
            if (e.key === 'ArrowUp') { e.preventDefault(); (i > 0 ? all[i - 1] : input).focus(); }
            if (e.key === 'Escape') { openList(input, list, false); input.focus(); }
        });
    });

    // Employee home: hidden until "Sign into Customer Account". Smart Supply page: the session, active
    const session = employee ? null : readAsmSession();
    if (session) state = { open: true, company: session.company, customer: session.customer, endsAt: session.endsAt };
    render();
    if (session) startTimer(false);
}

// function focusSearchField (){
//     const searchfield = document.getElementsByClassName("search-field").focus();
// }

// ----------------Search Button drop-down show options


// document.getElementById("search-dropdown").addEventListener("click", searchButton);
    
// function searchButton(){    
//     if(document.getElementById("search-options").style.display == "none"){
//         document.getElementById("search-options").style.display = "block";    
//         document.getElementById("search-options").style.visibility = "visible";
//     } else {
//         document.getElementById("search-options").style.display = "none";
//         document.getElementById("search-options").style.visibility = "hidden";
//     }
// }


