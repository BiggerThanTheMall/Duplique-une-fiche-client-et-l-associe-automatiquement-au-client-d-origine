// ==UserScript==
// @name         Modulr – Dupliquer & Associer Client
// @namespace    https://github.com/BiggerThanTheMall/tampermonkey-ltoa
// @version      1.9.3
// @description  Duplique une fiche client et l’associe automatiquement au client d’origine
// @author       LTOA
// @match        https://courtage.modulr.fr/fr/scripts/clients/clients_card.php*
// @match        https://courtage.modulr.fr/fr/scripts/clients/clients_manage.php*
// @run-at       document-idle
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_deleteValue
// @grant        GM_addStyle

// @updateURL    https://raw.githubusercontent.com/BiggerThanTheMall/Duplique-une-fiche-client-et-l-associe-automatiquement-au-client-d-origine/main/Modulr-Dupliquer-Associer-Client.user.js
// @downloadURL  https://raw.githubusercontent.com/BiggerThanTheMall/Duplique-une-fiche-client-et-l-associe-automatiquement-au-client-d-origine/main/Modulr-Dupliquer-Associer-Client.user.js
// ==/UserScript==

(function() {
    'use strict';

    // ═══════════════════════════════════════════════════════════════
    // STYLES CSS
    // ═══════════════════════════════════════════════════════════════
    GM_addStyle(`
        #ltoa-duplicate-modal .ltoa-modal {
            background:var(--mdr-color-surface,#fff); color:var(--mdr-color-text,#131f2e);
            border-radius:var(--mdr-radius-lg,12px);display:flex;flex-direction:column;
            box-shadow:0 12px 42px #131f2e24; font-family:inherit;
        }
        #ltoa-duplicate-modal .ltoa-modal-body {min-height:0; overflow-y:auto; overscroll-behavior:contain}
        #ltoa-duplicate-modal .ltoa-modal-header {background:var(--mdr-color-surface,#fff);color:var(--mdr-color-text,#131f2e);border-bottom:1px solid var(--mdr-color-border,#d2dae0);padding:16px 20px}
        #ltoa-duplicate-modal .ltoa-modal-header :is(h2,button) {color:inherit}
        #ltoa-duplicate-modal .ltoa-modal-close:hover {background:var(--mdr-color-surface-page,#f5f6f7)}
        #ltoa-duplicate-modal .ltoa-btn {font-family:inherit;font-weight:500;font-size:13px;line-height:20px;min-height:var(--button-height,33px);padding:5px 12px;border-radius:var(--mdr-radius-sm,6px)}
        #ltoa-duplicate-modal .ltoa-btn-primary:not(:disabled) {background:var(--mdr-color-primary,#688396);color:var(--mdr-color-on-primary,#fff);transform:none}
        #ltoa-duplicate-modal .ltoa-form-group :is(input,select) {border-radius:var(--mdr-radius-sm,6px);font:inherit;box-sizing:border-box;min-height:var(--button-height,33px);padding:5px 10px}
        @media(max-width:540px){#ltoa-duplicate-modal :is(.ltoa-form-grid,.ltoa-association-grid){grid-template-columns:1fr}}
        button.ltoa-duplicate-icon {border:0;padding:0;vertical-align:middle}
        button.ltoa-duplicate-icon:focus-visible {outline:2px solid var(--mdr-color-primary,#688396);outline-offset:2px}
        /* Bouton icône style Modulr */
        .ltoa-duplicate-icon {
            cursor: pointer;
            margin-right: 4px;
        }

        .ltoa-duplicate-icon .fa-stack-2x {
            color: var(--mdr-color-primary,#688396);
            transition: color 0.2s ease;
        }

        .ltoa-duplicate-icon:hover .fa-stack-2x {
            color: var(--mdr-color-primary-text,#5e7687);
        }

        .ltoa-duplicate-icon .fa-stack-1x {
            color: white;
        }

        /* Modal Overlay */
        .ltoa-modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.6);
            backdrop-filter: blur(4px);
            z-index: 99999;
            display: flex;
            align-items: center;
            justify-content: center;
            opacity: 0;
            visibility: hidden;
            transition: all 0.3s ease;
        }

        .ltoa-modal-overlay.active {
            opacity: 1;
            visibility: visible;
        }

        /* Modal Container */
        .ltoa-modal {
            background: white;
            border-radius: 16px;
            width: 95%;
            max-width: 580px;
            max-height: 90vh;
            overflow: hidden;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            transform: scale(0.9) translateY(20px);
            transition: all 0.3s ease;
        }

        .ltoa-modal-overlay.active .ltoa-modal {
            transform: scale(1) translateY(0);
        }

        /* Modal Header */
        .ltoa-modal-header {
            background: linear-gradient(135deg, #215c7f 0%, #1b4d69 100%);
            color: white;
            padding: 20px 24px;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        .ltoa-modal-header h2 {
            margin: 0;
            font-size: 18px;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .ltoa-modal-close {
            background: rgba(255, 255, 255, 0.2);
            border: none;
            color: white;
            width: 36px;
            height: 36px;
            border-radius: 50%;
            cursor: pointer;
            font-size: 18px;
            transition: all 0.2s ease;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .ltoa-modal-close:hover {
            background: rgba(255, 255, 255, 0.3);
            transform: rotate(90deg);
        }

        /* Modal Body */
        .ltoa-modal-body {
            padding: 24px;
            max-height: 60vh;
            overflow-y: auto;
        }

        /* Section Title */
        .ltoa-section-title {
            font-size: 13px;
            font-weight: 600;
            color: var(--mdr-color-primary,#688396);
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin: 0 0 16px 0;
            padding-bottom: 8px;
            border-bottom: 2px solid #e0d3b1;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        /* Form Grid */
        .ltoa-form-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
            margin-bottom: 24px;
        }

        /* Form Group */
        .ltoa-form-group {
            display: flex;
            flex-direction: column;
            gap: 6px;
        }

        .ltoa-form-group.full-width {
            grid-column: 1 / -1;
        }

        .ltoa-form-group label {
            font-size: 12px;
            font-weight: 600;
            color: #555;
            display: flex;
            align-items: center;
            gap: 6px;
        }

        .ltoa-form-group label .fa {
            color: var(--mdr-color-primary,#688396);
            font-size: 11px;
        }

        .ltoa-form-group label .required {
            color: #e74c3c;
        }

        .ltoa-form-group input,
        .ltoa-form-group select {
            padding: 10px 14px;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            font-size: 14px;
            transition: all 0.2s ease;
            background: #fafafa;
        }

        .ltoa-form-group input:focus,
        .ltoa-form-group select:focus {
            outline: none;
            border-color: var(--mdr-color-primary,#688396);
            background: white;
            box-shadow: 0 0 0 3px rgba(104, 131, 150, 0.1);
        }

        .ltoa-form-group input::placeholder {
            color: #aaa;
        }

        .ltoa-form-group input.error {
            border-color: #e74c3c;
            background: #fef5f5;
        }

        /* Association Type Select */
        .ltoa-association-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 10px;
            margin-top: 8px;
        }

        .ltoa-association-option {
            position: relative;
        }

        .ltoa-association-option input {
            position: absolute;
            opacity: 0;
            cursor: pointer;
        }

        .ltoa-association-option label {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 12px 14px;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s ease;
            font-size: 13px;
            font-weight: 500;
            background: #fafafa;
        }

        .ltoa-association-option input:checked + label {
            border-color: var(--mdr-color-primary-text,#5e7687);
            background: linear-gradient(135deg, rgba(33, 92, 127, 0.08) 0%, rgba(104, 131, 150, 0.08) 100%);
            color: var(--mdr-color-primary-text,#5e7687);
        }

        .ltoa-association-option label:hover {
            border-color: var(--mdr-color-primary,#688396);
            background: #f5f5f5;
        }

        .ltoa-association-option .ltoa-radio-dot {
            width: 18px;
            height: 18px;
            border: 2px solid #ccc;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s ease;
            flex-shrink: 0;
        }

        .ltoa-association-option input:checked + label .ltoa-radio-dot {
            border-color: var(--mdr-color-primary-text,#5e7687);
        }

        .ltoa-association-option input:checked + label .ltoa-radio-dot::after {
            content: '';
            width: 10px;
            height: 10px;
            background: var(--mdr-color-primary-text,#5e7687);
            border-radius: 50%;
        }

        /* Modal Footer */
        .ltoa-modal-footer {
            padding: 16px 24px;
            background: #f8f9fa;
            border-top: 1px solid #e0e0e0;
            display: flex;
            justify-content: flex-end;
            gap: 12px;
        }

        .ltoa-btn {
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s ease;
            display: flex;
            align-items: center;
            gap: 8px;
            border: none;
        }

        .ltoa-btn-secondary {
            background: #e0e0e0;
            color: #555;
        }

        .ltoa-btn-secondary:hover {
            background: #d0d0d0;
        }

        .ltoa-btn-primary {
            background: linear-gradient(135deg, #688396 0%, #215c7f 100%);
            color: white;
            box-shadow: 0 2px 8px rgba(33, 92, 127, 0.3);
        }

        .ltoa-btn-primary:hover {
            background: linear-gradient(135deg, #215c7f 0%, #1b4d69 100%);
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(33, 92, 127, 0.4);
        }

        .ltoa-btn-primary:disabled {
            opacity: 0.5;
            cursor: not-allowed;
            transform: none;
        }

        /* Info Box */
        .ltoa-info-box {
            background: linear-gradient(135deg, rgba(214, 196, 145, 0.2) 0%, rgba(214, 196, 145, 0.1) 100%);
            border: 1px solid #d6c491;
            border-radius: 8px;
            padding: 12px 16px;
            margin-bottom: 20px;
            display: flex;
            align-items: flex-start;
            gap: 12px;
        }

        .ltoa-info-box .fa {
            color: #b5a060;
            font-size: 16px;
            margin-top: 2px;
        }

        .ltoa-info-box-content {
            font-size: 13px;
            color: #666;
            line-height: 1.5;
        }

        .ltoa-info-box-content strong {
            color: #444;
        }

        /* Loading State */
        .ltoa-loading {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 40px;
            gap: 16px;
        }

        .ltoa-spinner {
            width: 48px;
            height: 48px;
            border: 4px solid #e0e0e0;
            border-top-color: var(--mdr-color-primary-text,#5e7687);
            border-radius: 50%;
            animation: ltoa-spin 1s linear infinite;
        }

        @keyframes ltoa-spin {
            to { transform: rotate(360deg); }
        }

        .ltoa-loading-text {
            font-size: 14px;
            color: #666;
            text-align: center;
        }

        /* Toast Notification */
        .ltoa-toast {
            position: fixed;
            bottom: 24px;
            right: 24px;
            background: var(--mdr-color-primary-text,#5e7687);
            color: white;
            padding: 16px 24px;
            border-radius: 12px;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
            z-index: 999999;
            display: flex;
            align-items: center;
            gap: 12px;
            transform: translateY(100px);
            opacity: 0;
            transition: all 0.3s ease;
        }

        .ltoa-toast.show {
            transform: translateY(0);
            opacity: 1;
        }

        .ltoa-toast.success {
            background: linear-gradient(135deg, #27ae60 0%, #219a52 100%);
        }

        .ltoa-toast.error {
            background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
        }

        /* Scrollbar */
        .ltoa-modal-body::-webkit-scrollbar {
            width: 8px;
        }

        .ltoa-modal-body::-webkit-scrollbar-track {
            background: #f1f1f1;
            border-radius: 4px;
        }

        .ltoa-modal-body::-webkit-scrollbar-thumb {
            background: #c1c1c1;
            border-radius: 4px;
        }

        .ltoa-modal-body::-webkit-scrollbar-thumb:hover {
            background: #a1a1a1;
        }

        /* Processing overlay */
        .ltoa-processing-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(255, 255, 255, 0.97);
            z-index: 999998;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 20px;
        }

        .ltoa-processing-overlay .ltoa-spinner {
            width: 60px;
            height: 60px;
        }

        .ltoa-processing-overlay .ltoa-processing-text {
            font-size: 18px;
            color: var(--mdr-color-primary-text,#5e7687);
            font-weight: 600;
        }

        .ltoa-processing-overlay .ltoa-processing-step {
            font-size: 14px;
            color: #666;
        }
    `);

    // ═══════════════════════════════════════════════════════════════
    // CONFIGURATION DES TYPES D'ASSOCIATION
    // ═══════════════════════════════════════════════════════════════
    const ASSOCIATION_TYPES = [
        { value: '102', label: 'Conjoint', icon: '💑' },
        { value: '104', label: 'Enfant', icon: '👶' },
        { value: '105', label: 'Parent', icon: '👨‍👩‍👧' },
        { value: '108', label: 'Frère/Sœur', icon: '👫' },
        { value: '66', label: 'Autre', icon: '👤' },
        { value: '67', label: 'Dirigeant Assimilé Salarié', icon: '👔' },
        { value: '68', label: 'Dirigeant TNS', icon: '💼' },
        { value: '69', label: 'Employé', icon: '🧑‍💼' },
        { value: '70', label: 'Établissement', icon: '🏢' },
        { value: '71', label: 'Filiale', icon: '🏛️' }
    ];

    // ═══════════════════════════════════════════════════════════════
    // UTILITAIRES
    // ═══════════════════════════════════════════════════════════════
    function showToast(message, type = 'success') {
        document.querySelectorAll('.ltoa-toast').forEach(t => t.remove());

        const toast = document.createElement('div');
        toast.className = `ltoa-toast ${type}`;
        toast.innerHTML = `
            <span class="fa fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></span>
            <span>${message}</span>
        `;
        document.body.appendChild(toast);

        setTimeout(() => toast.classList.add('show'), 100);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }

    function showProcessingOverlay(text, step) {
        let overlay = document.querySelector('.ltoa-processing-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'ltoa-processing-overlay';
            overlay.innerHTML = `
                <div class="ltoa-spinner"></div>
                <div class="ltoa-processing-text">${text}</div>
                <div class="ltoa-processing-step">${step}</div>
            `;
            document.body.appendChild(overlay);
        } else {
            overlay.querySelector('.ltoa-processing-text').textContent = text;
            overlay.querySelector('.ltoa-processing-step').textContent = step;
        }
    }

    function hideProcessingOverlay() {
        const overlay = document.querySelector('.ltoa-processing-overlay');
        if (overlay) overlay.remove();
    }

    // Simuler un vrai clic utilisateur (pour jQuery UI autocomplete)
    function simulateRealClick(element) {
        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const eventOptions = {
            bubbles: true,
            cancelable: true,
            clientX: centerX,
            clientY: centerY
        };

        element.dispatchEvent(new MouseEvent('mousedown', eventOptions));
        element.dispatchEvent(new MouseEvent('mouseup', eventOptions));
        element.dispatchEvent(new MouseEvent('click', eventOptions));
    }

    // Work on a clone, including when the page was parsed with DOMParser.
    function ltoaLines(node) {
        if (!node) return [];
        const copy = node.cloneNode(true);
        copy.querySelectorAll('script,style,textarea,input,button,select,[hidden],.hidden,.ui_copy_button,.contact_line_copy,.modulr-addr-btns,.modulr-age-badge,#export-btn-container,#export-btn,#export-dropdown').forEach(el => el.remove());
        copy.querySelectorAll('br').forEach(el => el.replaceWith('\n'));
        copy.querySelectorAll('div,p,li').forEach(el => { el.prepend('\n'); el.append('\n'); });
        return copy.textContent.split(/\r?\n/).map(s => s.replace(/\s+/g,' ').trim()).filter(Boolean);
    }

    function ltoaAddress(node) {
        const lines = ltoaLines(node);
        if (/^france$/i.test(lines.at(-1) || '')) lines.pop();
        // Certaines adresses séparent la commune du code par un saut de ligne.
        if (/^\d{5}$/.test(lines.at(-2) || '') && /^[\p{L}][\p{L} .’'()-]*(?:\s+CEDEX\s*\d*)?$/iu.test(lines.at(-1) || '')) {
            lines.splice(-2,2,lines.slice(-2).join(' '));
        }
        const matches = lines.map(s => s.match(/^(\d{5})\s+(.+)$/u)).filter(Boolean);
        const postal = matches.length === 1 && matches[0][0] === lines.at(-1) &&
            /[\p{L}]/u.test(matches[0][2]) ? matches[0] : null;
        return {
            full: lines.join(', '), streets: postal ? lines.slice(0,-1) : [],
            cp: postal?.[1] || '', city: postal?.[2] || ''
        };
    }

    // Contact previews and related cards can repeat the primary card's IDs.
    function ltoaClientCard(doc) {
        const cards = [...doc.querySelectorAll('.vcard')].filter(n =>
            !n.closest('#clients_users_and_contacts,#related_clients,.client_association_sub_tab,span.hidden,.icons_cell'));
        const main = cards.filter(n => n.closest('.entity_info_block_0'));
        return (main.length ? main : cards).length === 1 ? (main[0] || cards[0]) : null;
    }

    function ltoaPrimaryAddress(doc) {
        const card = ltoaClientCard(doc);
        if (!card && doc.querySelector('.vcard')) return ltoaAddress(null);
        const scope = card || doc;
        const main = scope.querySelectorAll('[id="address_block_1"] .address_block_content');
        const nodes = main.length ? main : scope.querySelectorAll('.address_block_content');
        return ltoaAddress(nodes.length === 1 ? nodes[0] : null);
    }

    function extractClientData() {
        const card = ltoaClientCard(document);
        const data = {
            id: null,
            civilite: '0',
            nom: '',
            prenom: '',
            dateNaissance: '',
            email: '',
            telephone: '',
            adresse: '',
            codePostal: '',
            ville: '',
            pays: 'FRANCE'
        };

        // Extraire l'ID du client
        const clientIdInput = document.querySelector('#client_id_');
        const route = new URL(location.href).searchParams;
        const id = route.get('id');
        if (/^[1-9]\d*$/.test(id || '') && route.getAll('id').length === 1 &&
            (!clientIdInput?.value || clientIdInput.value === id)) data.id = id;

        // Extraire nom depuis le titre de la page
        // Format: "NOM, Prénom" ou avec icône devant
        const pageTitle = document.querySelector('.page_title');
        if (pageTitle) {
            // Prendre le textContent et chercher le pattern "NOM, Prénom"
            const titleText = ltoaLines(pageTitle).join(' ');

            // Chercher le pattern avec virgule : tout avant la virgule = NOM, tout après = Prénom
            const commaIndex = titleText.indexOf(',');
            if (commaIndex !== -1) {
                // Extraire la partie avant la virgule
                let nomPart = titleText.substring(0, commaIndex).trim();
                let prenomPart = titleText.substring(commaIndex + 1).trim();

                // Le nom peut avoir des espaces avant (à cause de l'icône), on nettoie
                // On garde TOUT le nom tel quel, sans enlever de caractères
                // Juste supprimer les espaces en début/fin
                data.nom = nomPart.trim();
                data.prenom = prenomPart.trim();


            }
        }

        // Extraire email
        const emailLink = card?.querySelector('.vcard_bottom_line a[href*="documents_send.php"]');
        if (emailLink) {
            data.email = emailLink.getAttribute('title') || emailLink.textContent.trim();
        }

        // Extraire téléphone
        const phoneLink = card?.querySelector('.vcard_bottom_line a[href^="tel:"]');
        if (phoneLink) {
            data.telephone = phoneLink.textContent.trim();
        }

        const address = ltoaPrimaryAddress(document);
        [data.adresse = '', data.complement = '', data.complement2 = ''] = address.streets;
        data.codePostal = address.cp;
        data.ville = address.city;
        data.unresolved = address.streets.length > 3 || !address.cp;

        return data;
    }

    // ═══════════════════════════════════════════════════════════════
    // CRÉATION DU MODAL
    // ═══════════════════════════════════════════════════════════════
    function validBirthDate(text) {
        const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
        if (!match) return false;
        const [,day,month,year] = match.map(Number);
        const date = new Date(year,month-1,day);
        return date.getFullYear()===year && date.getMonth()===month-1 && date.getDate()===day && date<=new Date();
    }

    function createModal(clientData) {
        const escapeValue = value => String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
        const overlay = document.createElement('div');
        overlay.className = 'ltoa-modal-overlay';
        overlay.id = 'ltoa-duplicate-modal';

        const associationOptions = ASSOCIATION_TYPES.map((type, index) => `
            <div class="ltoa-association-option">
                <input type="radio" name="association_type" id="assoc_${type.value}" value="${type.value}" ${index === 0 ? 'checked' : ''}>
                <label for="assoc_${type.value}">
                    <span class="ltoa-radio-dot"></span>
                    <span>${type.icon} ${type.label}</span>
                </label>
            </div>
        `).join('');

        overlay.innerHTML = `
            <div class="ltoa-modal">
                <div class="ltoa-modal-header">
                    <h2><span class="fa fa-clone"></span> Dupliquer & Associer</h2>
                    <button class="ltoa-modal-close" id="ltoa-close-modal">
                        <span class="fa fa-times"></span>
                    </button>
                </div>
                <div class="ltoa-modal-body">
                    <div class="ltoa-info-box">
                        <span class="fa fa-info-circle"></span>
                        <div class="ltoa-info-box-content">
                            Création d'une nouvelle fiche liée à <strong>${escapeValue(clientData.prenom)} ${escapeValue(clientData.nom)}</strong>.
                        </div>
                    </div>

                    <h3 class="ltoa-section-title">
                        <span class="fa fa-user"></span> Nouveau client
                    </h3>
                    <div class="ltoa-form-grid">
                        <div class="ltoa-form-group">
                            <label><span class="fa fa-user-tie"></span> Civilité</label>
                            <select id="ltoa-civilite">
                                <option value="0"></option>
                                <option value="1">M.</option>
                                <option value="2">Mme</option>
                                <option value="3">Mlle</option>
                                <option value="4">M. et Mme</option>
                                <option value="5">M. et Mlle</option>
                                <option value="6">Dr</option>
                                <option value="7">Me</option>
                            </select>
                        </div>
                        <div class="ltoa-form-group">
                            <label><span class="fa fa-calendar"></span> Date de naissance <span class="required">*</span></label>
                            <input type="text" id="ltoa-date-naissance" value="" placeholder="JJ/MM/AAAA" required>
                        </div>
                        <div class="ltoa-form-group">
                            <label><span class="fa fa-id-card"></span> Nom</label>
                            <input type="text" id="ltoa-nom" value="${escapeValue(clientData.nom)}">
                        </div>
                        <div class="ltoa-form-group">
                            <label><span class="fa fa-id-card"></span> Prénom <span class="required">*</span></label>
                            <input type="text" id="ltoa-prenom" value="" placeholder="Prénom du nouveau client" required>
                        </div>
                        <div class="ltoa-form-group">
                            <label><span class="fa fa-envelope"></span> Email</label>
                            <input type="email" id="ltoa-email" value="${escapeValue(clientData.email)}" placeholder="email@exemple.com">
                        </div>
                        <div class="ltoa-form-group">
                            <label><span class="fa fa-phone"></span> Téléphone mobile</label>
                            <input type="text" id="ltoa-telephone" value="${escapeValue(clientData.telephone)}" placeholder="06 XX XX XX XX">
                        </div>
                    </div>

                    <h3 class="ltoa-section-title">
                        <span class="fa fa-home"></span> Adresse
                    </h3>
                    <div class="ltoa-form-grid">
                        <div class="ltoa-form-group full-width">
                            <label><span class="fa fa-map-marker-alt"></span> Adresse</label>
                            <input type="text" id="ltoa-adresse" value="${escapeValue(clientData.adresse)}">
                        </div>
                        <div class="ltoa-form-group">
                            <label for="ltoa-address2">Complément d’adresse</label>
                            <input type="text" id="ltoa-address2" value="${escapeValue(clientData.complement)}">
                        </div>
                        <div class="ltoa-form-group">
                            <label for="ltoa-address3">Complément supplémentaire</label>
                            <input type="text" id="ltoa-address3" value="${escapeValue(clientData.complement2)}">
                        </div>
                        <div class="ltoa-form-group">
                            <label><span class="fa fa-map-pin"></span> Code postal</label>
                            <input type="text" id="ltoa-code-postal" value="${escapeValue(clientData.codePostal)}">
                        </div>
                        <div class="ltoa-form-group">
                            <label><span class="fa fa-city"></span> Ville</label>
                            <input type="text" id="ltoa-ville" value="${escapeValue(clientData.ville)}">
                        </div>
                    </div>

                    <h3 class="ltoa-section-title">
                        <span class="fa fa-link"></span> Lien avec ${escapeValue(clientData.prenom)} ${escapeValue(clientData.nom)}
                    </h3>
                    <div class="ltoa-association-grid">
                        ${associationOptions}
                    </div>
                </div>
                <div class="ltoa-modal-footer">
                    <button class="ltoa-btn ltoa-btn-secondary" id="ltoa-cancel">
                        <span class="fa fa-times"></span> Annuler
                    </button>
                    <button class="ltoa-btn ltoa-btn-primary" id="ltoa-submit" disabled>
                        <span class="fa fa-check"></span> Créer & Associer
                    </button>
                </div>
            </div>
        `;

        for (const field of overlay.querySelectorAll('.ltoa-form-group')) {
            const label=field.querySelector('label'), input=field.querySelector('input,select');
            if (label && input?.id) label.htmlFor=input.id;
        }
        document.body.appendChild(overlay);
        setTimeout(() => overlay.classList.add('active'), 10);

        document.getElementById('ltoa-close-modal').addEventListener('click', closeModal);
        document.getElementById('ltoa-cancel').addEventListener('click', closeModal);
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) closeModal();
        });

        // Validation en temps réel
        const prenomInput = document.getElementById('ltoa-prenom');
        const dateInput = document.getElementById('ltoa-date-naissance');
        const submitBtn = document.getElementById('ltoa-submit');

        function validateForm() {
            const prenom = prenomInput.value.trim();
            const date = dateInput.value.trim();
            const dateValid = validBirthDate(date);

            prenomInput.classList.toggle('error', !prenom);
            dateInput.classList.toggle('error', !date || !dateValid);

            submitBtn.disabled = !prenom || !date || !dateValid;
        }

        prenomInput.addEventListener('input', validateForm);
        dateInput.addEventListener('input', validateForm);

        document.getElementById('ltoa-submit').addEventListener('click', () => handleSubmit(clientData));
        setTimeout(() => prenomInput.focus(), 300);
    }

    function closeModal() {
        const overlay = document.getElementById('ltoa-duplicate-modal');
        if (overlay) {
            overlay.classList.remove('active');
            setTimeout(() => overlay.remove(), 300);
        }
    }

    // ═══════════════════════════════════════════════════════════════
    // LOGIQUE DE SOUMISSION
    // ═══════════════════════════════════════════════════════════════
    async function handleSubmit(originalClientData) {
        const newClientData = {
            civilite: document.getElementById('ltoa-civilite').value,
            nom: document.getElementById('ltoa-nom').value.trim(),
            prenom: document.getElementById('ltoa-prenom').value.trim(),
            dateNaissance: document.getElementById('ltoa-date-naissance').value.trim(),
            email: document.getElementById('ltoa-email').value.trim(),
            telephone: document.getElementById('ltoa-telephone').value.trim(),
            adresse: document.getElementById('ltoa-adresse').value.trim(),
            complement: document.getElementById('ltoa-address2').value.trim(),
            complement2: document.getElementById('ltoa-address3').value.trim(),
            codePostal: document.getElementById('ltoa-code-postal').value.trim(),
            ville: document.getElementById('ltoa-ville').value.trim(),
            associationType: document.querySelector('input[name="association_type"]:checked').value,
            originalClientId: originalClientData.id,
            originalNom: originalClientData.nom,
            originalPrenom: originalClientData.prenom
        };

        if (!newClientData.prenom) {
            showToast('Le prénom est obligatoire', 'error');
            return;
        }

        if (!validBirthDate(newClientData.dateNaissance)) {
            showToast('La date de naissance est obligatoire (format JJ/MM/AAAA)', 'error');
            return;
        }

        if (!cardId() || cardId() !== originalClientData.id || originalClientData.unresolved ||
            !newClientData.nom || !newClientData.adresse || !newClientData.ville || !/^\d{5}$/.test(newClientData.codePostal)) {
            return alert("Identité ou adresse incomplète. Utilisez la création manuelle pour cette fiche.");
        }
        if (pending()) return;
        const key = 'dup-'+crypto.randomUUID();
        sessionStorage.setItem(tabKey,key);
        GM_setValue(key,{...newClientData,key,expires:Date.now()+300000,step:'create_client'});
        closeModal();
        window.location.href = 'https://courtage.modulr.fr/fr/scripts/clients/clients_manage.php?office=1&add_type=0';
    }

    // ═══════════════════════════════════════════════════════════════
    // GESTION PAGE DE CRÉATION CLIENT
    // ═══════════════════════════════════════════════════════════════
    // The per-tab token is opaque. Personal data stays in userscript storage.
    const tabKey = 'ltoa-duplicate-key-v2';
    function pending(step) {
        const key = sessionStorage.getItem(tabKey);
        if (!/^dup-[\da-f-]{36}$/i.test(key || '')) return null;
        const data = GM_getValue(key, null);
        if (!data || Date.now() > data.expires) {
            GM_deleteValue(key);
            sessionStorage.removeItem(tabKey);
            return null;
        }
        return !step || step === data.step ? data : null;
    }

    function endFlow(message) {
        const key = sessionStorage.getItem(tabKey);
        if (/^dup-[\da-f-]{36}$/i.test(key || '')) GM_deleteValue(key);
        sessionStorage.removeItem(tabKey);
        hideProcessingOverlay();
        if (message) alert(message);
    }

    function cardId() {
        const id = new URL(location.href).searchParams.get('id');
        if (new URL(location.href).searchParams.getAll('id').length!==1) return '';
        const hidden = document.querySelector('#client_id_')?.value;
        return /^[1-9]\d*$/.test(id || '') && (!hidden || hidden === id) ? id : '';
    }

    function handleClientCreationPage() {
        if (!pending('create_client')) return;
        const params = new URL(location.href).searchParams;
        if (params.get('add_type') !== '0' || params.has('id') || params.has('client_id') ||
            params.get('office') !== '1') return endFlow();
        const started = Date.now();
        const timer = setInterval(() => {
            const data = pending('create_client');
            if (!data) return clearInterval(timer);
            if (document.querySelector('#formCreationClient input[name="client[last_name]"]')) {
                clearInterval(timer);
                GM_setValue(data.key, {...data, step:'filling'});
                fillClientForm(data);
            } else if (Date.now() - started > 15000) {
                clearInterval(timer);
                endFlow('Formulaire de création introuvable. Aucun enregistrement automatique.');
            }
        }, 300);
    }

    function fillClientForm(data) {
        const fail = () => endFlow("Enregistrement automatique suspendu. Vérifiez la fiche et ses coordonnées avant de poursuivre manuellement.");
        const form = document.querySelector('#formCreationClient');
        if (!form || document.querySelectorAll('#formCreationClient').length !== 1 ||
            !data.nom || !data.prenom || !data.dateNaissance || !data.adresse || !data.ville ||
            !/^\d{5}$/.test(data.codePostal)) return fail();
        const fields = {
            last_name:data.nom, first_name:data.prenom, birth_date:data.dateNaissance,
            email:data.email, mobile_phone:data.telephone, address_1:data.adresse,
            address_2:data.complement, address_3:data.complement2, postal_code:data.codePostal, city:data.ville
        };
        const items = [];
        for (const [key,value] of Object.entries(fields)) {
            const inputs = form.querySelectorAll('input[name="client['+key+']"]');
            if (!value && !inputs.length) continue;
            const el = inputs[0];
            if (inputs.length !== 1 || el.disabled || el.readOnly || (el.value && el.value !== value)) return fail();
            items.push([el,value || '']);
        }
        const title = data.civilite && data.civilite !== '0' ? data.civilite : '';
        const radio = title && [...form.querySelectorAll('input[name="selectItemclient[title]"]')].find(el => el.value === title);
        if (title && (!radio || radio.disabled)) return fail();
        if (radio) {
            const label=radio.closest('label.ms-label');
            if (label && !label.getClientRects().length) label.closest('.ms-parent')?.querySelector('button.ms-choice')?.click();
            if (!radio.checked) (label || radio).click();
        }
        for (const [el,value] of items) {
            if (!value) continue;
            el.value = value;
            el.dispatchEvent(new Event('input',{bubbles:true}));
            el.dispatchEvent(new Event('change',{bubbles:true}));
        }
        setTimeout(() => {
            if (pending('filling')?.key !== data.key) return;
            const buttons = form.querySelectorAll('button.formCreationEntities[type="submit"]');
            if (!form.isConnected || buttons.length !== 1 || buttons[0].disabled ||
                (radio && (!radio.checked || !form.contains(radio))) ||
                items.some(([el,value]) => !form.contains(el) || el.disabled || el.value !== value) ||
                form.checkValidity?.() === false) return fail();
            GM_setValue(data.key,{...data, step:'waiting_redirect'});
            buttons[0].click();
        }, 1000);
    }

    function handlePostCreationRedirect() {
        const data = pending('waiting_redirect');
        if (!data) return;
        const id = cardId();
        const norm = s => String(s || '').trim().toLowerCase().replace(/\s+/g,' ');
        const name = norm(ltoaLines(document.querySelector('.page_title')).join(' '));
        if (!id || id === data.originalClientId || name !== norm(data.nom+', '+data.prenom) ||
            !confirm("Vérifiez la fiche créée avant l’association.\n"+data.prenom+" "+data.nom+" · n° "+id+
            "\nLier cette fiche à "+data.originalPrenom+" "+data.originalNom+" · n° "+data.originalClientId+" ?")) return endFlow();
        GM_setValue(data.key,{...data,newClientId:id,step:'associate_client'});
        location.href = '/fr/scripts/clients/clients_card.php?id='+data.originalClientId+'#entity_menu_client=7&entity_menu_client_association=1';
    }

    function handleAssociationPage() {
        const clientData = pending('associate_client');
        if (!clientData || cardId() !== clientData.originalClientId) return endFlow();
        setTimeout(() => {
            if (pending('associate_client')?.key === clientData.key) endFlow('Vérifiez la liaison manuellement.');
        }, 20000);
        showProcessingOverlay('Association en cours...', 'Ouverture du menu...');

        setTimeout(() => {
            // Onglet Associations
            const associationsTab = document.querySelector('.entity_menu_item_7');
            if (associationsTab && !associationsTab.classList.contains('entity_menu_active_item')) associationsTab.click();

            setTimeout(() => {
                // Sous-onglet Clients/groupes
                const clientsGroupsTab = document.querySelector('.entity_menu_item_30');
                if (clientsGroupsTab && !clientsGroupsTab.classList.contains('entity_menu_active_item')) clientsGroupsTab.click();

                setTimeout(() => {
                    performAssociation(clientData);
                }, 1000);
            }, 800);
        }, 1000);
    }

    function performAssociation(clientData) {
        if (pending('associate_client')?.key !== clientData.key || cardId() !== clientData.originalClientId) return;
        showProcessingOverlay('Association en cours...', 'Recherche du client...');

        const attachBtn = document.querySelector('#change_client_association');
        if (attachBtn) {
            if (!document.querySelector('#change_client_association_block #client_to_attach')?.getClientRects().length) attachBtn.click();

            setTimeout(() => {
                const searchInput = document.querySelector('#change_client_association_block #client_to_attach');
                if (pending('associate_client')?.key !== clientData.key || cardId() !== clientData.originalClientId) return;
                if (searchInput?.getClientRects().length && !searchInput.value) {
                    const searchTerm = clientData.nom;


                    searchInput.focus();

                    // Essayer avec jQuery si disponible
                    if (typeof jQuery !== 'undefined' && jQuery(searchInput).autocomplete) {
                        console.log('LTOA: Utilisation de jQuery autocomplete');
                        jQuery(searchInput).val(searchTerm);
                        jQuery(searchInput).autocomplete('search', searchTerm);
                    } else {
                        console.log('LTOA: jQuery non disponible, simulation clavier');
                        // Simuler la frappe caractère par caractère
                        simulateTyping(searchInput, searchTerm);
                    }

                    // Attendre que l'autocomplete charge les résultats
                    waitForAutocomplete(clientData);
                }
            }, 1000);
        }
    }

    function simulateTyping(input, text) {
        input.value = '';
        input.focus();

        for (let i = 0; i < text.length; i++) {
            setTimeout(() => {
                input.value += text[i];

                // Déclencher les événements
                const keydownEvent = new KeyboardEvent('keydown', {
                    key: text[i],
                    code: 'Key' + text[i].toUpperCase(),
                    bubbles: true
                });
                const inputEvent = new Event('input', { bubbles: true });
                const keyupEvent = new KeyboardEvent('keyup', {
                    key: text[i],
                    code: 'Key' + text[i].toUpperCase(),
                    bubbles: true
                });

                input.dispatchEvent(keydownEvent);
                input.dispatchEvent(inputEvent);
                input.dispatchEvent(keyupEvent);
            }, i * 50);
        }
    }

    function waitForAutocomplete(clientData) {
        let attempts = 0;
        const maxAttempts = 25;

        const checkInterval = setInterval(() => {
            attempts++;

            // Chercher la liste autocomplete visible
            const autocompleteList = document.querySelector('.ui-autocomplete:not([style*="display: none"])');
            const items = autocompleteList ? autocompleteList.querySelectorAll('li.ui-menu-item') : [];

            console.log(`LTOA: Tentative ${attempts}, items: ${items.length}`);

            if (items.length > 0) {
                clearInterval(checkInterval);
                selectFromAutocomplete(clientData, items);
            } else if (attempts >= maxAttempts) {
                clearInterval(checkInterval);
                endFlow('Fiche introuvable. Vérifiez la liaison manuellement.');
            }
        }, 300);
    }

    function selectFromAutocomplete(data, items) {
        const manual = () => endFlow('Association à vérifier manuellement. Aucun lien automatique n’a été enregistré.');
        if (pending('associate_client')?.key !== data.key || cardId() !== data.originalClientId ||
            typeof jQuery === 'undefined' || !data.newClientId) return manual();
        const input = document.querySelector('#client_to_attach');
        if (!input || input.closest('#change_client_association_block') === null || !input.getClientRects().length ||
            !/^[1-9]\d*$/.test(data.newClientId) || data.newClientId === data.originalClientId) return manual();
        const matches = [...items].filter(item => {
            const record = jQuery(item).data('item.autocomplete') || jQuery(item).data('ui-autocomplete-item');
            return String(record?.id || '') === data.newClientId;
        });
        if (matches.length !== 1) return manual();
        // Let ModulR populate the hidden ID. Never synthesize one from a name.
        (matches[0].querySelector('a') || matches[0]).click();
        setTimeout(() => {
            const block = document.querySelector('#change_client_association_block');
            const selected = block?.querySelector('#client_to_attach_id');
            const type = block?.querySelector('select[name="group_type"]');
            if (selected?.value !== data.newClientId || !type || type.disabled ||
                ![...type.querySelectorAll('option')].some(o=>!o.disabled && o.value===data.associationType)) return manual();
            const widget = type.nextElementSibling;
            const hasWidget = widget?.classList.contains('ms-parent');
            const radios = hasWidget ? [...widget.querySelectorAll('input[name="selectItemgroup_type"]')].filter(el=>el.value===data.associationType) : [];
            if (hasWidget) {
                const label = radios[0]?.closest('label.ms-label');
                if (radios.length!==1 || !label || radios[0].disabled) return manual();
                if (type.value!==data.associationType || !radios[0].checked) {
                    if (!label.getClientRects().length) widget.querySelector('button.ms-choice')?.click();
                    if (!label.getClientRects().length) return manual();
                    label.click();
                }
            } else {
                type.value = data.associationType;
                type.dispatchEvent(new Event('change', {bubbles:true}));
            }
            setTimeout(() => {
                const buttons = block.querySelectorAll('button[type="submit"]');
                if (!block.isConnected || !block.contains(type) || !block.contains(selected) ||
                    !input.getClientRects().length || !block.contains(input) || type.disabled ||
                    pending('associate_client')?.key !== data.key || cardId() !== data.originalClientId ||
                    buttons.length !== 1 || buttons[0].disabled || selected.value !== data.newClientId ||
                    (hasWidget && (!radios[0].checked || !block.contains(radios[0]))) ||
                    type.value !== data.associationType) return manual();
                endFlow();
                buttons[0].click();
                // Keep the native confirmation or error visible on the association tab.
            }, 500);
        }, 350);
    }

    function init() {
        if (window.self !== window.top) return;
        if (location.pathname.endsWith('/clients_manage.php')) return handleClientCreationPage();
        if (!location.pathname.endsWith('/clients_card.php')) return;
        const data = pending();
        if (data?.step === 'waiting_redirect') return handlePostCreationRedirect();
        if (data?.step === 'associate_client' && cardId() === data.originalClientId) return handleAssociationPage();
        if (data) endFlow();
        addDuplicateButton();
    }

    function addDuplicateButton() {
        const checkReady = setInterval(() => {
            const infoButton = document.querySelector('.card_template_section .tooltip.tooltip_menu.square_icon');
            const iconContainer = infoButton?.closest('.right');

            if (iconContainer) {
                clearInterval(checkReady);

                if (document.querySelector('.ltoa-duplicate-icon')) return;

                const btn = document.createElement('button');
                btn.type = 'button';
                btn.setAttribute('aria-label','Dupliquer et associer ce client');
                btn.className = 'fa-stack fa-lg square_icon ltoa-duplicate-icon';
                btn.setAttribute('title', 'Dupliquer & Associer ce client');
                btn.innerHTML = `
                    <span class="fa fa-square fa-stack-2x"></span>
                    <span class="fa fa-clone fa-stack-1x fa-inverse"></span>
                `;

                btn.addEventListener('click', () => {
                    const clientData = extractClientData();
                    createModal(clientData);
                });

                iconContainer.insertBefore(btn, infoButton);
            }
        }, 500);

        setTimeout(() => clearInterval(checkReady), 10000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
