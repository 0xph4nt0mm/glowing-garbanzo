const API_URL = '/api/accounts';

const storage =
{
    getAccounts: async () =>
    {
        try
        {
            const response = await fetch(API_URL);
            const data = await response.json();
            return data.data;
        }
        catch (error)
        {
            console.error('Error fetching accounts:', error);
            return [];
        }
    },

    addAccount: async (accountData) =>
    {
        try
        {
            const response = await fetch(API_URL,
            {
                method: 'POST',
                headers:
                {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(accountData),
            });

            if (!response.ok)
            {
                const errText = await response.text();
                throw new Error(`Server responded with ${response.status}: ${errText}`);
            }

            const data = await response.json();
            return data;
        }
        catch (error)
        {
            console.error('Error adding account:', error);
            alert("Failed to add account: " + error.message);
            return null;
        }
    },

    updateAccount: async (id, accountData) =>
    {
        try
        {
            const response = await fetch(`${API_URL}/${id}`,
            {
                method: 'PUT',
                headers:
                {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(accountData),
            });

            const data = await response.json();
            return data;
        }
        catch (error)
        {
            console.error('Error updating account:', error);
            return null;
        }
    },

    deleteAccount: async (id) =>
    {
        try
        {
            const response = await fetch(`${API_URL}/${id}`,
            {
                method: 'DELETE',
            });

            const data = await response.json();
            return data;
        }
        catch (error)
        {
            console.error('Error deleting account:', error);
            return null;
        }
    }
};

class Account
{
    constructor(path_to_logo, user_id, totp_key = null)
    {
        this.logo = path_to_logo;
        this.user_id = user_id;
        this.code = this.generate_code();
        this.totp_key = totp_key;
    }

    generate_code()
    {
        return Math.floor(100000 + Math.random() * 900000);
    }
}

function promptModal(title, fields, callback)
{
    let overlay = document.querySelector('.modal-overlay');

    if (!overlay)
    {
        overlay = document.createElement('div');
        overlay.className = 'modal-overlay';
        overlay.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.7); display: flex; justify-content: center;
            align-items: center; z-index: 1000;
        `;
        document.body.appendChild(overlay);
    }

    overlay.innerHTML = '';

    const modal = document.createElement('div');
    modal.style.cssText = `
        background: #15153b; padding: 20px; border-radius: 10px;
        width: 300px; color: white; display: flex; flex-direction: column; gap: 10px;
        box-shadow: 0 0 20px rgba(0,0,0,0.5);
    `;

    const h2 = document.createElement('h2');
    h2.textContent = title;
    modal.appendChild(h2);

    const inputs = {};

    fields.forEach(field =>
    {
        const input = document.createElement('input');
        input.type = field.type || 'text';
        input.placeholder = field.placeholder;
        input.value = field.value || '';
        input.style.cssText = `
            padding: 8px; border-radius: 5px; border: 1px solid #484875;
            background: #242454; color: white;
        `;
        modal.appendChild(input);
        inputs[field.name] = input;
    });

    const btnContainer = document.createElement('div');
    btnContainer.style.cssText = 'display: flex; gap: 10px; margin-top: 10px;';

    const saveBtn = document.createElement('button');
    saveBtn.textContent = 'Save';
    saveBtn.style.cssText = 'padding: 8px 16px; border-radius: 5px; border: none; background: #4caf50; color: white; cursor: pointer;';
    saveBtn.onclick = () =>
    {
        const data = {};
        for (let key in inputs) data[key] = inputs[key].value;
        callback(data);
        document.body.removeChild(overlay);
    };

    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = 'Cancel';
    cancelBtn.style.cssText = 'padding: 8px 16px; border-radius: 5px; border: none; background: #f44336; color: white; cursor: pointer;';
    cancelBtn.onclick = () => document.body.removeChild(overlay);

    btnContainer.appendChild(saveBtn);
    btnContainer.appendChild(cancelBtn);
    modal.appendChild(btnContainer);
    overlay.appendChild(modal);
}

function display_account(object, containerId = "auth_account_boxes")
{
    const container = document.getElementById(containerId);
    if (!container) return;

    const account_box = document.createElement("div");
    account_box.className = "account_box";
    account_box.dataset.id = object.account_id;

    const image = document.createElement("img");
    image.src = object.image || "images/icons/default.png";
    image.className = "account_logo";
    image.onerror = () => { image.src = "images/icons/default.png"; };
    account_box.appendChild(image);

    const menu = document.createElement("button");
    menu.className = "account_menu";
    menu.textContent = "⋮";
    account_box.appendChild(menu);

    const popup = document.createElement("ul");
    popup.className = "popup_menu";
    popup.style.display = "none";

    const actions =
    {
        "Edit details": () =>
        {
            const newData =
            {
                service_name: "Edited Service",
                account_email: "edited@example.com"
            };
            storage.updateAccount(object.account_id, newData).then(() => location.reload());
        },

        "Change Icon": () =>
        {
            promptModal("Change Icon URL",
            [
                { name: 'image', placeholder: 'Image URL', value: object.image }
            ],
            (data) =>
            {
                storage.updateAccount(object.account_id, data).then(() => location.reload());
            });
        },

        "Delete": () =>
        {
            if (confirm("Are you sure you want to delete this account?"))
            {
                storage.deleteAccount(object.account_id).then(() =>
                {
                    account_box.remove();
                });
            }
        }
    };

    const options = ["Edit details", "Change Icon", "Delete"];

    options.forEach(text =>
    {
        const item = document.createElement("li");
        item.textContent = text;
        if (text === "Delete") item.classList.add("danger");
        item.onclick = (e) =>
        {
            e.stopPropagation();
            if (actions[text]) actions[text]();
            popup.style.display = "none";
        };
        popup.appendChild(item);
    });

    account_box.appendChild(popup);

    menu.addEventListener("click", (e) =>
    {
        e.stopPropagation();
        document.querySelectorAll('.popup_menu').forEach(p => p.style.display = 'none');
        popup.style.display = popup.style.display === "block" ? "none" : "block";
    });

    document.addEventListener("click", () =>
    {
        popup.style.display = "none";
    });

    const user_id = document.createElement("p");
    user_id.className = "user_id";
    user_id.textContent = object.account_email || object.service_name;
    account_box.appendChild(user_id);

    const code = Math.floor(100000 + Math.random() * 900000);

    const otp = document.createElement("h1");
    otp.className = "auth_code";
    otp.textContent = String(code).replace(/(\d{3})(\d{3})/, "$1 $2");
    account_box.appendChild(otp);

    const copied = document.createElement("p");
    copied.className = "copied_text";
    copied.textContent = "Click to Copy";
    account_box.appendChild(copied);

    account_box.addEventListener("click", () =>
    {
        navigator.clipboard.writeText(String(code));
        copied.textContent = "Copied to Clipboard!";
        setTimeout(() => copied.textContent = "Click to Copy", 2000);
    });

    container.appendChild(account_box);
}

async function loadAccounts()
{
    const accounts = await storage.getAccounts();
    const container = document.getElementById('auth_account_boxes');
    container.innerHTML = '';
    if (accounts.length === 0)
    {
        container.innerHTML = '\n\nNo accounts found. Add one!';
    }
    accounts.forEach(account =>
    {
        display_account(account);
    });
}

loadAccounts();

const addBtn = document.querySelector('.fab');
if (addBtn)
{
    addBtn.addEventListener('click', async () =>
    {
        const icons =
        [
            "images/icons/amazonpay_dark.png",
            "images/icons/onedrive.png",
            "images/icons/protonmail.png",
            "images/icons/android.png",
            "images/icons/xbox.png",
            "images/icons/google.png"
        ];

        const placeholderData =
        {
            service_name: "Demo Service",
            account_email: "demo@example.com",
            secret_key: "JBSWY3DPEHPK3PXP",
            image: icons[Math.floor(Math.random() * icons.length)]
        };

        try
        {
            const result = await storage.addAccount(placeholderData);
            if (result)
            {
                loadAccounts();
            }
        }
        catch (error)
        {
            console.error("Failed to add placeholder account:", error);
            alert("Failed to add account");
        }
    });
}

const accountMenu = document.querySelector('.account_menu');
if (accountMenu)
{
    accountMenu.addEventListener('click', () =>
    {
        document.querySelector('.popup-menu')?.classList.toggle('show');
    });
}
