


const dialog = document.getElementById('volunteer-dialog');
const openButton = document.getElementById('open-volunteer-dialog');
const closeButton = document.getElementById('close-volunteer-dialog');

if (dialog && openButton && closeButton) {
    openButton.addEventListener('click', () => dialog.showModal());
    closeButton.addEventListener('click', () => dialog.close());

    // Close when clicking the dark area outside the dialog
    dialog.addEventListener('click', (event) => {
        if (event.target === dialog) {
            dialog.close();
        }
    });
}