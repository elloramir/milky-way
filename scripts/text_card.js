import { createEmptyImage } from "./utils.js";

export default
class TextCard {

	static IMAGE = createEmptyImage();

	constructor(x, y, board) {
		const template = document.getElementById("text-card");
		const content = template.content;
		
		this.board = board;
		this.element = document.importNode(content, true);
		this.input = this.element.querySelector(".content-input");
		this.card = this.element.querySelector(".text-card");

		this.xBeforeDrag = 0;
		this.yBeforeDrag = 0;

		// Set a default message for any empty card
		this.input.textContent = "Empty card";

		this.card.addEventListener("dragstart", this.startDrag.bind(this));
		this.card.addEventListener("dragover", this.dragover.bind(this));
		this.card.addEventListener("drag", this.dragging.bind(this));
		this.card.addEventListener("dblclick", this.doubleClick.bind(this));
		this.card.addEventListener("focusout", this.focusOut.bind(this));

		this.setPosition(x, y);
	}

	startDrag(event) {
		// Does not drag card if we are trying to move the board
		if (this.board.isMovingAllowed) {
			event.preventDefault();
			return;
		}

		this.board.liftTextCard(this);

		// Calculate the relative position where we clicked on card before drag
		const cardLeft = parseFloat(this.card.style.left) || 0;
		const cardTop = parseFloat(this.card.style.top) || 0;

		this.xBeforeDrag = (event.clientX - this.board.offsetX) / this.board.scale - cardLeft;
		this.yBeforeDrag = (event.clientY - this.board.offsetY) / this.board.scale - cardTop;

		// Disable ghost image
		event.dataTransfer.setDragImage(TextCard.IMAGE, 0, 0);
	}

	dragover(event) {
		event.preventDefault();
	}

	dragging(event) {
		const { clientX, clientY } = event;

		// I did not found a better solution, fell free to make a PR ¯\_(ツ)_/¯
		if (clientX !== 0 && clientY !== 0) {
			const x = (clientX - this.board.offsetX) / this.board.scale - this.xBeforeDrag;
			const y = (clientY - this.board.offsetY) / this.board.scale - this.yBeforeDrag;

			this.setPosition(x, y);
		}
	}

	doubleClick(event) {
		this.input.setAttribute("contenteditable", true);
		this.input.click();

		const range = document.createRange();
		range.selectNodeContents(this.input);
		
		// Select all elements
		const sel = window.getSelection();
		sel.removeAllRanges();
		sel.addRange(range);
	}

	focusOut(event) {
		this.input.setAttribute("contenteditable", false);
	}

	setPosition(x, y) {
		this.card.style.left = `${x}px`;
		this.card.style.top = `${y}px`;
	}
};
