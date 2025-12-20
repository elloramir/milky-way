import TextCard from "./text_card.js";

const body = document.body;

export default class Board {

	static MIN_ZOOM = 0.3;
	static MAX_ZOOM = 3.0;

	constructor() {
		this.cards = new Array();
		this.xBeforeMove = 0;
		this.yBeforeMove = 0;

		this.offsetX = 0;
		this.offsetY = 0;
		this.scale = 1;

		this.isMovingAllowed = false;
		this.isMoving = false;

		this.boardContainer = document.getElementById("board-container");
		this.boardCanvas = document.getElementById("board-canvas");

		body.addEventListener("dblclick", this.createTextCard.bind(this));
		body.addEventListener("click", this.unselectAll.bind(this));
		body.addEventListener("mousedown", this.moveStart.bind(this));
		body.addEventListener("mouseup", this.moveEnd.bind(this));
		body.addEventListener("mousemove", this.moveMove.bind(this));
		body.addEventListener("wheel", this.zoom.bind(this), { passive: false });

		document.addEventListener("keydown", this.pressKey.bind(this));
		document.addEventListener("keyup", this.releaseKey.bind(this));
	}

	zoom(event) {
		// Prevent default window event
		if (event.ctrlKey || event.metaKey) {
			event.preventDefault();
		}

		// Get mouse position
		const mouseX = event.clientX;
		const mouseY = event.clientY;

		// Get the point in canvas coordinates before zoom
		const canvasX = (mouseX - this.offsetX) / this.scale;
		const canvasY = (mouseY - this.offsetY) / this.scale;

		// Apply zoom
		const zoomValue = event.deltaY * -0.002;
		const zoom = this.scale + zoomValue;
		const zoomClamped = Math.max(Board.MIN_ZOOM, Math.min(Board.MAX_ZOOM, zoom));
		this.scale = zoomClamped;

		// Adjust offset so the point stays under the mouse
		this.offsetX = mouseX - canvasX * this.scale;
		this.offsetY = mouseY - canvasY * this.scale;

		this.updateTransform();
	}

	pressKey(event) {
		if (event.keyCode === 32 && !event.repeat) {
			this.isMovingAllowed = true;
			body.style.cursor = "grab";
		}
	}

	releaseKey(event) {
		if (event.keyCode === 32) {
			this.isMovingAllowed = false;
			body.style.cursor = "pointer";
		}
	}

	moveStart(event) {
		if (this.isMovingAllowed) {
			this.xBeforeMove = event.clientX;
			this.yBeforeMove = event.clientY;
			this.isMoving = true;
			body.style.cursor = "grabbing";
		}
	}

	moveEnd(event) {
		this.isMoving = false;
	}

	moveMove(event) {
		if (this.isMoving) {
			const deltaX = event.clientX - this.xBeforeMove;
			const deltaY = event.clientY - this.yBeforeMove;
			
			this.offsetX += deltaX;
			this.offsetY += deltaY;
			
			// Update base position for next movement
			this.xBeforeMove = event.clientX;
			this.yBeforeMove = event.clientY;
			
			this.updateTransform();
		}
	}

	setOffset(x, y) {
		this.offsetX = x;
		this.offsetY = y;
	}

	updateTransform() {
		this.boardCanvas.style.transform = `translate(${this.offsetX}px, ${this.offsetY}px) scale(${this.scale})`;
	}

	createTextCard(event) {
		// Ignore clicks from places other than the board container
		if (event.target !== this.boardContainer && event.target !== this.boardCanvas) {
			event.preventDefault();
			return;
		}
		
		// Adjust coordinates considering offset and scale
		const x = (event.clientX - this.offsetX) / this.scale;
		const y = (event.clientY - this.offsetY) / this.scale;		
		const textCard = new TextCard(x, y, this);


		this.cards.push(textCard);
		this.liftTextCard(textCard);
		this.boardCanvas.append(textCard.element);
	}

	unselectAll(event) {
		// Remove focus from last element
		if (event.target == body) {
			document.activeElement.blur();
		}
	}

	liftTextCard(textCard) {
		for (const other of this.cards) {
			other.card.style.zIndex = "0";
		}
		textCard.card.style.zIndex = "1";
	}
}
