import TextCard from "/scripts/text_card.js";

const body = document.body;

export default class Board {
	constructor() {
		this.notes = new Array();
		this.xBeforeMove = 0;
		this.yBeforeMove = 0;

		this.offsetX = 0;
		this.offsetY = 0;
		this.scale = 1;

		this.isMovingAllowed = false;
		this.isMoving = false;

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
		if (event.ctrlKey || event.metaKey) {
			event.preventDefault();
		
			const zoomValue = event.deltaY * -0.002;
			const zoom = this.scale + zoomValue;
			const zoomClamped = Math.max(0.3, Math.min(3, zoom));
			this.scale = zoomClamped;
			this.updateTransform();
		}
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
		body.style.transform = `translate(${this.offsetX}px, ${this.offsetY}px) scale(${this.scale})`;
	}

	createTextCard(event) {
		// Ignore clicks from places other than the body stage
		if (event.target !== document.body) {
			event.preventDefault();
			return;
		}
		
		// Adjust coordinates considering offset and scale
		const x = (event.clientX - this.offsetX) / this.scale;
		const y = (event.clientY - this.offsetY) / this.scale;
		
		const textCard = new TextCard(x, y, this);
		this.notes.push(textCard);
		body.append(textCard.element);
	}

	unselectAll(event) {
		// Remove focus from last element
		if (event.target == body) {
			document.activeElement.blur();
		}
	}
}
