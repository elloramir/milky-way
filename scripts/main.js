import TextCard from "/scripts/text_card.js";

const body = document.body;

// Create new text cards
body.addEventListener("dblclick", function(event) {
	// Ignore clicks from places other than the body stage
	if (event.target !== document.body) {
		event.preventDefault();
		return;
	}

	const textCard = new TextCard(event.clientX, event.clientY);
	body.append(textCard.element);
});

body.addEventListener("click", function(event) {
	// Remove focus from last element
	if (event.target == document.body) {
		document.activeElement.blur();
	}
});
