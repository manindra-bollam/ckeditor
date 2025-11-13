// /**
//  * @license Copyright (c) 2003-2024, CKSource Holding sp. z o.o. All rights reserved.
//  * For licensing, see LICENSE.md.
//  */

// import {
// 	ClassicEditor,
// 	Bold,
// 	Essentials,
// 	Heading,
// 	Italic,
// 	Paragraph,
// 	ButtonView,
// 	Plugin,
// 	List
// } from 'ckeditor5';
// import 'ckeditor5/ckeditor5.css';

// class Timestamp extends Plugin {
// 	init(){
// 		const editor = this.editor;
// 		editor.ui.componentFactory.add('timestamp',()=>{
// 			const button = new ButtonView()
// 			button.set({
// 				label: 'Timestamp',
// 				withText:true
// 			})

// 			button.on('execute',()=>{
// 				const now = new Date()
// 				editor.model.change(writer=>{
// 					editor.model.insertContent(writer.createText(now.toString()))
// 				})
// 			})
// 			return button;
// 		})
// 		console.log('Timestamp was iitialized...')
// 	}
// }

// class FontColor1 extends Plugin {
// 	init() {
// 		const editor = this.editor;

// 		// 1. Schema: allow attribute on text
// 		editor.model.schema.extend( '$text', { allowAttributes: 'fontColor' } );

// 		// 2. Downcast: model 'fontColor' -> <span style="color:...">
// 		editor.conversion.for( 'downcast' ).attributeToElement( {
// 			model: 'fontColor',
// 			view: ( attributeValue, conversionApi ) => {
// 				if ( !attributeValue ) return;
// 				const writer = conversionApi.writer;
// 				return writer.createAttributeElement( 'span', { style: 'color:' + attributeValue }, { priority: 7 } );
// 			}
// 		} );

// 		// 3. Upcast: <span style="color:..."> -> model 'fontColor'
// 		editor.conversion.for( 'upcast' ).elementToAttribute( {
// 			view: {
// 				name: 'span',
// 				styles: {
// 					color: /[\s\S]+/
// 				}
// 			},
// 			model: {
// 				key: 'fontColor',
// 				value: viewElement => viewElement.getStyle( 'color' )
// 			}
// 		} );

// 		// 4. UI: toolbar button that opens native color picker
// 		editor.ui.componentFactory.add( 'fontColor', locale => {
// 			const button = new ButtonView( locale );
// 			button.set( {
// 				label: 'Text color',
// 				withText: true,
// 				tooltip: true
// 			} );

// 			let colorInput = null;

// 			function createColorInput() {
// 				colorInput = document.createElement( 'input' );
// 				colorInput.type = 'color';
// 				colorInput.style.position = 'fixed';
// 				colorInput.style.left = '-9999px';
// 				document.body.appendChild( colorInput );

// 				colorInput.addEventListener( 'input', () => {
// 					const color = colorInput.value;
// 					editor.model.change( writer => {
// 						const selection = editor.model.document.selection;

// 						if ( selection.isCollapsed ) {
// 							// typing attribute
// 							writer.setSelectionAttribute( 'fontColor', color );
// 						} else {
// 							// set attribute on every selected range
// 							for ( const range of selection.getRanges() ) {
// 								writer.setAttribute( 'fontColor', color, range );
// 							}
// 						}
// 					} );
// 					// return focus to editor
// 					editor.editing.view.focus();
// 				} );
// 			}

// 			button.on( 'execute', () => {
// 				if ( !colorInput ) createColorInput();

// 				// Try to prefill with current color
// 				const sel = editor.model.document.selection;
// 				const currentColor = sel && sel.getAttribute && sel.getAttribute( 'fontColor' );
// 				if ( currentColor ) {
// 					const hex = rgbToHex( currentColor );
// 					if ( hex ) colorInput.value = hex;
// 				}

// 				colorInput.click();
// 			} );

// 			// helper: convert rgb(...) -> #rrggbb
// 			function rgbToHex( rgb ) {
// 				if ( !rgb ) return null;
// 				const m = rgb.match( /rgba?\s*\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/i );
// 				if ( m ) {
// 					const r = Number(m[1]).toString(16).padStart(2,'0');
// 					const g = Number(m[2]).toString(16).padStart(2,'0');
// 					const b = Number(m[3]).toString(16).padStart(2,'0');
// 					return `#${r}${g}${b}`;
// 				}
// 				if ( rgb[0] === '#' ) return rgb;
// 				return null;
// 			}

// 			return button;
// 		} );

// 		// Optional command to remove color on selection
// 		editor.commands.add( 'removeFontColor', {
// 			execute() {
// 				editor.model.change( writer => {
// 					const selection = editor.model.document.selection;
// 					if ( selection.isCollapsed ) {
// 						writer.removeSelectionAttribute( 'fontColor' );
// 					} else {
// 						for ( const range of selection.getRanges() ) {
// 							writer.removeAttribute( 'fontColor', range );
// 						}
// 					}
// 				} );
// 			}
// 		} );
// 	}
// }


// /* class FontColor extends Plugin {
// 	init() {
// 		const editor = this.editor;

// 		// 1. Schema and conversion (same as before).
// 		editor.model.schema.extend( '$text', { allowAttributes: 'fontColor' } );

// 		editor.conversion.for( 'downcast' ).attributeToElement( {
// 			model: 'fontColor',
// 			view: ( attributeValue, conversionApi ) => {
// 				if ( !attributeValue ) return;
// 				const writer = conversionApi.writer;
// 				return writer.createAttributeElement(
// 					'span',
// 					{ style: 'color:' + attributeValue },
// 					{ priority: 7 }
// 				);
// 			}
// 		} );

// 		editor.conversion.for( 'upcast' ).elementToAttribute( {
// 			view: {
// 				name: 'span',
// 				styles: {
// 					color: /[\s\S]+/
// 				}
// 			},
// 			model: {
// 				key: 'fontColor',
// 				value: viewElement => viewElement.getStyle( 'color' )
// 			}
// 		} );

// 		// 2. UI: toolbar button + custom palette popup
// 		editor.ui.componentFactory.add( 'fontColor', locale => {
// 			const button = new ButtonView( locale );
// 			button.set( {
// 				label: 'A',            // visible button label — we will style it as color button
// 				withText: true,
// 				tooltip: 'Text color'
// 			} );

// 			// style the button a bit (you can adjust CSS later)
// 			button.element.style.fontWeight = '700';
// 			button.element.style.padding = '2px 6px';

// 			// palette DOM state
// 			let paletteEl = null;
// 			let isOpen = false;

// 			// define preset swatches (hex values)
// 			const SWATCHES = [
// 				'#000000', '#444444', '#7f7f7f', '#bfbfbf',
// 				'#ffffff', '#e60000', '#ff9900', '#ffcc00',
// 				'#008a00', '#0066cc', '#663399', '#cc0099'
// 			];

// 			// helper: create palette element
// 			function createPalette() {
// 				paletteEl = document.createElement('div');
// 				paletteEl.className = 'ck-fontcolor-palette';
// 				Object.assign(paletteEl.style, {
// 					position: 'absolute',
// 					zIndex: 9999,
// 					padding: '8px',
// 					border: '1px solid rgba(0,0,0,0.15)',
// 					background: '#fff',
// 					boxShadow: '0 6px 18px rgba(0,0,0,0.12)',
// 					borderRadius: '4px',
// 					display: 'grid',
// 					gridTemplateColumns: 'repeat(6, 22px)',
// 					gap: '6px'
// 				});

// 				// swatches
// 				for ( const color of SWATCHES ) {
// 					const sw = document.createElement('button');
// 					sw.type = 'button';
// 					sw.title = color;
// 					Object.assign(sw.style, {
// 						width: '22px',
// 						height: '22px',
// 						padding: '0',
// 						border: '1px solid rgba(0,0,0,0.08)',
// 						background: color,
// 						cursor: 'pointer',
// 						borderRadius: '2px'
// 					});
// 					sw.addEventListener('click', (ev) => {
// 						applyColor(color);
// 						closePalette();
// 						ev.preventDefault();
// 						ev.stopPropagation();
// 					});
// 					paletteEl.appendChild(sw);
// 				}

// 				// "More..." (opens native color picker) and "Clear"
// 				const more = document.createElement('button');
// 				more.type = 'button';
// 				more.textContent = 'More…';
// 				Object.assign(more.style, {
// 					gridColumn: 'span 3',
// 					height: '28px',
// 					borderRadius: '4px',
// 					cursor: 'pointer'
// 				});
// 				// hidden native input
// 				const nativeInput = document.createElement('input');
// 				nativeInput.type = 'color';
// 				nativeInput.style.position = 'fixed';
// 				nativeInput.style.left = '-9999px';
// 				document.body.appendChild(nativeInput);

// 				more.addEventListener('click', (ev) => {
// 					nativeInput.click();
// 					ev.preventDefault();
// 				});
// 				nativeInput.addEventListener('input', () => {
// 					applyColor(nativeInput.value);
// 					closePalette();
// 				});
// 				paletteEl.appendChild(more);

// 				const clearBtn = document.createElement('button');
// 				clearBtn.type = 'button';
// 				clearBtn.textContent = 'Clear';
// 				Object.assign(clearBtn.style, {
// 					gridColumn: 'span 3',
// 					height: '28px',
// 					borderRadius: '4px',
// 					cursor: 'pointer'
// 				});
// 				clearBtn.addEventListener('click', (ev) => {
// 					removeColor();
// 					closePalette();
// 					ev.preventDefault();
// 				});
// 				paletteEl.appendChild(clearBtn);

// 				document.body.appendChild(paletteEl);

// 				// click outside closes palette
// 				setTimeout(() => {
// 					document.addEventListener('click', docClickHandler);
// 				}, 0);
// 			}

// 			function docClickHandler(ev) {
// 				if (!isOpen) return;
// 				if (!paletteEl) return;
// 				if (paletteEl.contains(ev.target) || button.element.contains(ev.target)) return;
// 				closePalette();
// 			}

// 			function openPalette() {
// 				if (!paletteEl) createPalette();
// 				positionPalette();
// 				paletteEl.style.display = 'grid';
// 				isOpen = true;
// 			}

// 			function closePalette() {
// 				if (paletteEl) paletteEl.style.display = 'none';
// 				isOpen = false;
// 			}

// 			function positionPalette() {
// 				if (!paletteEl) return;
// 				const btnRect = button.element.getBoundingClientRect();
// 				const top = btnRect.bottom + 6 + window.scrollY;
// 				let left = btnRect.left + window.scrollX;
// 				// prefer aligning left, but keep on screen
// 				if (left + paletteEl.offsetWidth > window.innerWidth - 8) {
// 					left = window.innerWidth - paletteEl.offsetWidth - 8;
// 				}
// 				paletteEl.style.top = `${top}px`;
// 				paletteEl.style.left = `${left}px`;
// 			}

// 			// apply color to selection or as typing attribute
// 			function applyColor(color) {
// 				editor.model.change( writer => {
// 					const selection = editor.model.document.selection;
// 					if ( selection.isCollapsed ) {
// 						writer.setSelectionAttribute( 'fontColor', color );
// 					} else {
// 						for ( const range of selection.getRanges() ) {
// 							writer.setAttribute( 'fontColor', color, range );
// 						}
// 					}
// 				} );
// 				// ensure editor stays focused
// 				editor.editing.view.focus();
// 			}

// 			// remove color attribute
// 			function removeColor() {
// 				editor.model.change( writer => {
// 					const selection = editor.model.document.selection;
// 					if ( selection.isCollapsed ) {
// 						writer.removeSelectionAttribute( 'fontColor' );
// 					} else {
// 						for ( const range of selection.getRanges() ) {
// 							writer.removeAttribute( 'fontColor', range );
// 						}
// 					}
// 				} );
// 				editor.editing.view.focus();
// 			}

// 			// toggle palette on button click
// 			button.on( 'execute', () => {
// 				if ( !isOpen ) {
// 					openPalette();
// 				} else {
// 					closePalette();
// 				}
// 			} );

// 			// update button's small color marker using selection color (nice UX)
// 			const updateButtonColor = () => {
// 				const sel = editor.model.document.selection;
// 				const current = sel && sel.getAttribute && sel.getAttribute( 'fontColor' );
// 				// show a small colored underline or background on the button
// 				if ( current ) {
// 					button.element.style.boxShadow = `inset 0 -4px 0 0 ${current}`;
// 				} else {
// 					button.element.style.boxShadow = '';
// 				}
// 			};

// 			// listen for selection changes
// 			this.listenTo( editor.model.document.selection, 'change:attribute', updateButtonColor );
// 			this.listenTo( editor.model.document, 'change', updateButtonColor );

// 			// cleanup when editor destroyed
// 			editor.on( 'destroy', () => {
// 				if ( paletteEl ) {
// 					paletteEl.remove();
// 					paletteEl = null;
// 				}
// 				document.removeEventListener('click', docClickHandler);
// 			} );

// 			return button;
// 		} );

// 		// optional remove command (same as before)
// 		editor.commands.add( 'removeFontColor', {
// 			execute() {
// 				editor.model.change( writer => {
// 					const selection = editor.model.document.selection;
// 					if ( selection.isCollapsed ) {
// 						writer.removeSelectionAttribute( 'fontColor' );
// 					} else {
// 						for ( const range of selection.getRanges() ) {
// 							writer.removeAttribute( 'fontColor', range );
// 						}
// 					}
// 				});
// 			}
// 		});
// 	}
// } */


// class FontColor extends Plugin {
// 	init() {
// 		const editor = this.editor;

// 		// Schema & conversion (same as before)
// 		editor.model.schema.extend( '$text', { allowAttributes: 'fontColor' } );

// 		editor.conversion.for( 'downcast' ).attributeToElement( {
// 			model: 'fontColor',
// 			view: ( attributeValue, conversionApi ) => {
// 				if ( !attributeValue ) return;
// 				const writer = conversionApi.writer;
// 				return writer.createAttributeElement(
// 					'span',
// 					{ style: 'color:' + attributeValue },
// 					{ priority: 7 }
// 				);
// 			}
// 		} );

// 		editor.conversion.for( 'upcast' ).elementToAttribute( {
// 			view: {
// 				name: 'span',
// 				styles: {
// 					color: /[\s\S]+/
// 				}
// 			},
// 			model: {
// 				key: 'fontColor',
// 				value: viewElement => viewElement.getStyle( 'color' )
// 			}
// 		} );

// 		editor.ui.componentFactory.add( 'fontColor', locale => {
// 			const button = new ButtonView( locale );
// 			button.set( {
// 				label: 'A',
// 				withText: true,
// 				tooltip: 'Text color'
// 			} );

// 			button.element.style.fontWeight = '700';
// 			button.element.style.padding = '2px 6px';

// 			let paletteEl = null;
// 			let isOpen = false;
// 			let docClickAttached = false; // prevent duplicate listeners

// 			const SWATCHES = [
// 				'#000000', '#444444', '#7f7f7f', '#bfbfbf',
// 				'#ffffff', '#e60000', '#ff9900', '#ffcc00',
// 				'#008a00', '#0066cc', '#663399', '#cc0099'
// 			];

// 			function createPalette() {
// 				if ( paletteEl ) return; // defensive

// 				paletteEl = document.createElement('div');
// 				paletteEl.className = 'ck-fontcolor-palette';
// 				Object.assign(paletteEl.style, {
// 					position: 'absolute',
// 					zIndex: 9999,
// 					padding: '8px',
// 					border: '1px solid rgba(0,0,0,0.15)',
// 					background: '#fff',
// 					boxShadow: '0 6px 18px rgba(0,0,0,0.12)',
// 					borderRadius: '4px',
// 					display: 'grid',
// 					gridTemplateColumns: 'repeat(6, 22px)',
// 					gap: '6px'
// 				});

// 				for ( const color of SWATCHES ) {
// 					const sw = document.createElement('button');
// 					sw.type = 'button';
// 					sw.title = color;
// 					Object.assign(sw.style, {
// 						width: '22px',
// 						height: '22px',
// 						padding: '0',
// 						border: '1px solid rgba(0,0,0,0.08)',
// 						background: color,
// 						cursor: 'pointer',
// 						borderRadius: '2px'
// 					});
// 					sw.addEventListener('click', (ev) => {
// 						applyColor(color);
// 						closePalette();
// 						ev.preventDefault();
// 						ev.stopPropagation();
// 					});
// 					paletteEl.appendChild(sw);
// 				}

// 				// More.. and Clear
// 				const more = document.createElement('button');
// 				more.type = 'button';
// 				more.textContent = 'More…';
// 				Object.assign(more.style, {
// 					gridColumn: 'span 3',
// 					height: '28px',
// 					borderRadius: '4px',
// 					cursor: 'pointer'
// 				});
// 				const nativeInput = document.createElement('input');
// 				nativeInput.type = 'color';
// 				nativeInput.style.position = 'fixed';
// 				nativeInput.style.left = '-9999px';
// 				document.body.appendChild(nativeInput);

// 				more.addEventListener('click', (ev) => {
// 					nativeInput.click();
// 					ev.preventDefault();
// 				});
// 				nativeInput.addEventListener('input', () => {
// 					applyColor(nativeInput.value);
// 					closePalette();
// 				});
// 				paletteEl.appendChild(more);

// 				const clearBtn = document.createElement('button');
// 				clearBtn.type = 'button';
// 				clearBtn.textContent = 'Clear';
// 				Object.assign(clearBtn.style, {
// 					gridColumn: 'span 3',
// 					height: '28px',
// 					borderRadius: '4px',
// 					cursor: 'pointer'
// 				});
// 				clearBtn.addEventListener('click', (ev) => {
// 					removeColor();
// 					closePalette();
// 					ev.preventDefault();
// 				});
// 				paletteEl.appendChild(clearBtn);

// 				document.body.appendChild(paletteEl);

// 				// Attach doc click handler only once
// 				if ( !docClickAttached ) {
// 					document.addEventListener('click', docClickHandler);
// 					docClickAttached = true;
// 				}
// 			}

// 			function docClickHandler(ev) {
// 				if (!isOpen) return;
// 				if (!paletteEl) return;
// 				if (paletteEl.contains(ev.target) || button.element.contains(ev.target)) return;
// 				closePalette();
// 			}

// 			function openPalette() {
// 				if ( !paletteEl ) createPalette();

// 				// ---------- FIX: make measurable BEFORE positioning ----------
// 				// Show it invisibly to allow measurements, then position, then reveal.
// 				paletteEl.style.display = 'grid';
// 				paletteEl.style.visibility = 'hidden'; // keep invisible to user during measurement

// 				positionPalette(); // now offsetWidth/offsetHeight will be correct

// 				// reveal
// 				paletteEl.style.visibility = 'visible';
// 				isOpen = true;
// 			}

// 			function closePalette() {
// 				if ( paletteEl ) {
// 					paletteEl.style.display = 'none';
// 					paletteEl.style.visibility = 'visible';
// 				}
// 				isOpen = false;
// 			}

// 			function positionPalette() {
// 				if ( !paletteEl ) return;
// 				const btnRect = button.element.getBoundingClientRect();
// 				// measure after ensuring it's display != none
// 				const paletteW = paletteEl.offsetWidth;
// 				const top = btnRect.bottom + 6 + window.scrollY;
// 				let left = btnRect.left + window.scrollX;
// 				// adjust if off-screen
// 				if ( left + paletteW > window.innerWidth - 8 ) {
// 					left = Math.max(8, window.innerWidth - paletteW - 8);
// 				}
// 				paletteEl.style.top = `${top}px`;
// 				paletteEl.style.left = `${left}px`;
// 			}

// 			function applyColor(color) {
// 				editor.model.change( writer => {
// 					const selection = editor.model.document.selection;
// 					if ( selection.isCollapsed ) {
// 						writer.setSelectionAttribute( 'fontColor', color );
// 					} else {
// 						for ( const range of selection.getRanges() ) {
// 							writer.setAttribute( 'fontColor', color, range );
// 						}
// 					}
// 				} );
// 				editor.editing.view.focus();
// 			}

// 			function removeColor() {
// 				editor.model.change( writer => {
// 					const selection = editor.model.document.selection;
// 					if ( selection.isCollapsed ) {
// 						writer.removeSelectionAttribute( 'fontColor' );
// 					} else {
// 						for ( const range of selection.getRanges() ) {
// 							writer.removeAttribute( 'fontColor', range );
// 						}
// 					}
// 				} );
// 				editor.editing.view.focus();
// 			}

// 			button.on( 'execute', () => {
// 				if ( !isOpen ) {
// 					openPalette();
// 				} else {
// 					closePalette();
// 				}
// 			} );

// 			const updateButtonColor = () => {
// 				const sel = editor.model.document.selection;
// 				const current = sel && sel.getAttribute && sel.getAttribute( 'fontColor' );
// 				if ( current ) {
// 					button.element.style.boxShadow = `inset 0 -4px 0 0 ${current}`;
// 				} else {
// 					button.element.style.boxShadow = '';
// 				}
// 			};

// 			this.listenTo( editor.model.document.selection, 'change:attribute', updateButtonColor );
// 			this.listenTo( editor.model.document, 'change', updateButtonColor );

// 			editor.on( 'destroy', () => {
// 				if ( paletteEl ) {
// 					paletteEl.remove();
// 					paletteEl = null;
// 				}
// 				if ( docClickAttached ) {
// 					document.removeEventListener('click', docClickHandler);
// 					docClickAttached = false;
// 				}
// 			} );

// 			return button;
// 		} );

// 		// optional remove command
// 		editor.commands.add( 'removeFontColor', {
// 			execute() {
// 				editor.model.change( writer => {
// 					const selection = editor.model.document.selection;
// 					if ( selection.isCollapsed ) {
// 						writer.removeSelectionAttribute( 'fontColor' );
// 					} else {
// 						for ( const range of selection.getRanges() ) {
// 							writer.removeAttribute( 'fontColor', range );
// 						}
// 					}
// 				} );
// 			}
// 		} );
// 	}
// }


// class SafeFontColorV2 extends Plugin {
// 	init() {
// 		const editor = this.editor;

// 		// Schema & conversion (unchanged)
// 		editor.model.schema.extend( '$text', { allowAttributes: 'fontColor' } );
// 		editor.conversion.for( 'downcast' ).attributeToElement( {
// 			model: 'fontColor',
// 			view: ( attributeValue, conversionApi ) => {
// 				if ( !attributeValue ) return;
// 				const writer = conversionApi.writer;
// 				return writer.createAttributeElement( 'span', { style: 'color:' + attributeValue }, { priority: 7 } );
// 			}
// 		} );
// 		editor.conversion.for( 'upcast' ).elementToAttribute( {
// 			view: { name: 'span', styles: { color: /[\s\S]+/ } },
// 			model: { key: 'fontColor', value: viewElement => viewElement.getStyle( 'color' ) }
// 		} );

// 		editor.ui.componentFactory.add( 'fontColor', locale => {
// 			const button = new ButtonView( locale );
// 			button.set( { label: 'A', withText: true, tooltip: 'Text color' } );

// 			let paletteEl = null;
// 			let nativeInput = null;
// 			let isOpen = false;
// 			let docClickAttached = false;
// 			const SWATCHES = ['#000000','#444444','#7f7f7f','#bfbfbf','#ffffff','#e60000','#ff9900','#ffcc00','#008a00','#0066cc','#663399','#cc0099'];

// 			function ensureDom() {
// 				if ( paletteEl ) return;
// 				paletteEl = document.createElement('div');
// 				paletteEl.className = 'ck-fontcolor-palette';
// 				Object.assign(paletteEl.style, {
// 					position: 'absolute',
// 					zIndex: 9999,
// 					padding: '8px',
// 					border: '1px solid rgba(0,0,0,0.15)',
// 					background: '#fff',
// 					boxShadow: '0 6px 18px rgba(0,0,0,0.12)',
// 					borderRadius: '4px',
// 					display: 'grid',
// 					gridTemplateColumns: 'repeat(6, 22px)',
// 					gap: '6px'
// 				});
// 				for ( const color of SWATCHES ) {
// 					const sw = document.createElement('button');
// 					sw.type = 'button';
// 					sw.title = color;
// 					Object.assign(sw.style, {
// 						width: '22px', height: '22px', padding: '0',
// 						border: '1px solid rgba(0,0,0,0.08)',
// 						background: color, cursor: 'pointer', borderRadius: '2px'
// 					});
// 					sw.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); applyColor(color); closePalette(); });
// 					paletteEl.appendChild(sw);
// 				}

// 				const more = document.createElement('button');
// 				more.type = 'button';
// 				more.textContent = 'More…';
// 				Object.assign(more.style, { gridColumn: 'span 3', height: '28px', borderRadius: '4px', cursor: 'pointer' });

// 				nativeInput = document.createElement('input');
// 				nativeInput.type = 'color';
// 				nativeInput.style.position = 'fixed';
// 				nativeInput.style.left = '-9999px';
// 				nativeInput.addEventListener('input', () => { applyColor(nativeInput.value); closePalette(); });
// 				document.body.appendChild(nativeInput);
// 				more.addEventListener('click', (ev) => { ev.preventDefault(); nativeInput.click(); });
// 				paletteEl.appendChild(more);

// 				const clearBtn = document.createElement('button');
// 				clearBtn.type = 'button';
// 				clearBtn.textContent = 'Clear';
// 				Object.assign(clearBtn.style, { gridColumn: 'span 3', height: '28px', borderRadius: '4px', cursor: 'pointer' });
// 				clearBtn.addEventListener('click', (ev) => { ev.preventDefault(); removeColor(); closePalette(); });
// 				paletteEl.appendChild(clearBtn);

// 				document.body.appendChild(paletteEl);

// 				if ( !docClickAttached ) {
// 					document.addEventListener('click', docClickHandler);
// 					docClickAttached = true;
// 				}
// 			}

// 			function docClickHandler(ev) {
// 				if (!isOpen) return;
// 				if (!paletteEl) return;
// 				// If click is inside palette or inside the button (when button.element exists), ignore.
// 				if (paletteEl.contains(ev.target)) return;
// 				if (button.element && button.element.contains && button.element.contains(ev.target)) return;
// 				closePalette();
// 			}

// 			function openPalette() {
// 				ensureDom();
// 				if (!paletteEl) return;
// 				// ensure measurable before positioning (same fix as before)
// 				paletteEl.style.display = 'grid';
// 				paletteEl.style.visibility = 'hidden';
// 				positionPalette(); // uses safe guards below
// 				paletteEl.style.visibility = 'visible';
// 				isOpen = true;
// 			}

// 			function closePalette() {
// 				if (paletteEl) paletteEl.style.display = 'none';
// 				isOpen = false;
// 			}

// 			function positionPalette() {
// 				if (!paletteEl) return;
// 				// GUARD: don't assume button.element exists; fallback to sensible coords
// 				let btnRect = { left: 8, bottom: 8 };
// 				if ( button.element && typeof button.element.getBoundingClientRect === 'function' ) {
// 					try { btnRect = button.element.getBoundingClientRect(); } catch (e) { /* ignore */ }
// 				}
// 				const paletteW = paletteEl.offsetWidth || 220;
// 				const top = (btnRect.bottom || 8) + 6 + window.scrollY;
// 				let left = (btnRect.left || 8) + window.scrollX;
// 				if ( left + paletteW > window.innerWidth - 8 ) left = Math.max(8, window.innerWidth - paletteW - 8);
// 				paletteEl.style.top = `${top}px`;
// 				paletteEl.style.left = `${left}px`;
// 			}

// 			function applyColor(color) {
// 				try {
// 					editor.model.change( writer => {
// 						const selection = editor.model.document.selection;
// 						if ( selection.isCollapsed ) {
// 							writer.setSelectionAttribute( 'fontColor', color );
// 						} else {
// 							for ( const range of selection.getRanges() ) {
// 								writer.setAttribute( 'fontColor', color, range );
// 							}
// 						}
// 					} );
// 					editor.editing.view.focus();
// 				} catch (err) {
// 					console.error('applyColor error', err);
// 				}
// 			}

// 			function removeColor() {
// 				try {
// 					editor.model.change( writer => {
// 						const selection = editor.model.document.selection;
// 						if ( selection.isCollapsed ) {
// 							writer.removeSelectionAttribute( 'fontColor' );
// 						} else {
// 							for ( const range of selection.getRanges() ) {
// 								writer.removeAttribute( 'fontColor', range );
// 							}
// 						}
// 					} );
// 					editor.editing.view.focus();
// 				} catch (err) {
// 					console.error('removeColor error', err);
// 				}
// 			}

// 			// Toggle palette
// 			button.on( 'execute', () => {
// 				try {
// 					if ( !isOpen ) openPalette(); else closePalette();
// 				} catch (err) { console.error('toggle error', err); }
// 			} );

// 			// Update button visual indicator if the selection has a color.
// 			// IMPORTANT: guard button.element access (avoid crash during init)
// 			const updateButtonColor = () => {
// 				const sel = editor.model.document.selection;
// 				const current = sel && sel.getAttribute && sel.getAttribute( 'fontColor' );
// 				if ( button.element ) {
// 					if ( current ) {
// 						button.element.style.boxShadow = `inset 0 -4px 0 0 ${current}`;
// 					} else {
// 						button.element.style.boxShadow = '';
// 					}
// 				}
// 			};

// 			// Listen safely (these won't touch button.element directly)
// 			this.listenTo( editor.model.document.selection, 'change:attribute', updateButtonColor );
// 			this.listenTo( editor.model.document, 'change', updateButtonColor );

// 			// cleanup
// 			editor.on( 'destroy', () => {
// 				try {
// 					if ( paletteEl ) { paletteEl.remove(); paletteEl = null; }
// 					if ( nativeInput ) { nativeInput.remove(); nativeInput = null; }
// 					if ( docClickAttached ) { document.removeEventListener('click', docClickHandler); docClickAttached = false; }
// 				} catch (e) { /* noop */ }
// 			} );

// 			return button;
// 		} );

// 		// remove command
// 		editor.commands.add( 'removeFontColor', {
// 			execute() {
// 				editor.model.change( writer => {
// 					const selection = editor.model.document.selection;
// 					if ( selection.isCollapsed ) {
// 						writer.removeSelectionAttribute( 'fontColor' );
// 					} else {
// 						for ( const range of selection.getRanges() ) {
// 							writer.removeAttribute( 'fontColor', range );
// 						}
// 					}
// 				} );
// 			}
// 		} );
// 	}
// }


// ClassicEditor
// 	.create( document.querySelector( '#editor' ), {
// 		plugins: [ Essentials, Paragraph, Heading, List, Bold, Italic,Timestamp ,SafeFontColorV2],
// 		toolbar: [ 'heading', 'bold', 'italic', 'numberedList', 'bulletedList' ,'timestamp','fontColor'],
// 		licenseKey: 'GPL'
// 	} )
// 	.then( editor => {
// 		console.log( 'Editor was initialized', editor );
// 	} )
// 	.catch( error => {
// 		console.error( error.stack );

// 	} );
/**
 * Complete CKEditor setup with Timestamp + FontColor palette (safe, robust)
 * Paste this in place of your current script.
 */

import {
	ClassicEditor,
	Bold,
	Essentials,
	Heading,
	Italic,
	Paragraph,
	ButtonView,
	Plugin,
	List
} from 'ckeditor5';
import 'ckeditor5/ckeditor5.css';

class Timestamp extends Plugin {
	init() {
		const editor = this.editor;
		editor.ui.componentFactory.add( 'timestamp', () => {
			const button = new ButtonView();
			button.set( { label: 'Timestamp', withText: true } );

			button.on( 'execute', () => {
				const now = new Date();
				editor.model.change( writer => {
					editor.model.insertContent( writer.createText( now.toString() ) );
				} );
			} );

			return button;
		} );
		console.log( 'Timestamp initialized' );
	}
}

class FontColor extends Plugin {
	init() {
		const editor = this.editor;

		// 1) schema: allow fontColor on text
		try {
			editor.model.schema.extend( '$text', { allowAttributes: 'fontColor' } );
		} catch (e) {
			console.error( 'FontColor: schema error', e );
			return;
		}

		// 2) conversion: model -> view (downcast)
		editor.conversion.for( 'downcast' ).attributeToElement( {
			model: 'fontColor',
			view: ( attributeValue, conversionApi ) => {
				if ( !attributeValue ) return;
				const writer = conversionApi.writer;
				return writer.createAttributeElement( 'span', { style: 'color:' + attributeValue }, { priority: 7 } );
			}
		} );

		// 3) conversion: view -> model (upcast)
		editor.conversion.for( 'upcast' ).elementToAttribute( {
			view: {
				name: 'span',
				styles: { color: /[\s\S]+/ }
			},
			model: {
				key: 'fontColor',
				value: viewElement => viewElement.getStyle( 'color' )
			}
		} );

		// 4) UI: toolbar button + palette popup
		editor.ui.componentFactory.add( 'fontColor', locale => {
			const button = new ButtonView( locale );
			button.set( { label: 'A', withText: true, tooltip: 'Text color' } );

			// state
			let paletteEl = null;
			let nativeInput = null;
			let isOpen = false;
			let docClickAttached = false;

			const SWATCHES = [
				'#000000', '#444444', '#7f7f7f', '#bfbfbf',
				'#ffffff', '#e60000', '#ff9900', '#ffcc00',
				'#008a00', '#0066cc', '#663399', '#cc0099'
			];

			// create palette DOM and native input once
			function ensureDom() {
				if ( paletteEl ) return;

				// palette container
				paletteEl = document.createElement( 'div' );
				paletteEl.className = 'ck-fontcolor-palette';
				Object.assign( paletteEl.style, {
					position: 'absolute',
					zIndex: 9999,
					padding: '8px',
					border: '1px solid rgba(0,0,0,0.15)',
					background: '#fff',
					boxShadow: '0 6px 18px rgba(0,0,0,0.12)',
					borderRadius: '4px',
					display: 'grid',
					gridTemplateColumns: 'repeat(6, 22px)',
					gap: '6px'
				} );

				// swatches
				for ( const color of SWATCHES ) {
					const sw = document.createElement( 'button' );
					sw.type = 'button';
					sw.title = color;
					Object.assign( sw.style, {
						width: '22px',
						height: '22px',
						padding: '0',
						border: '1px solid rgba(0,0,0,0.08)',
						background: color,
						cursor: 'pointer',
						borderRadius: '2px'
					} );
					sw.addEventListener( 'click', ev => {
						ev.preventDefault();
						ev.stopPropagation();
						applyColor( color );
						closePalette();
					} );
					paletteEl.appendChild( sw );
				}

				// "More…" button
				const more = document.createElement( 'button' );
				more.type = 'button';
				more.textContent = 'More…';
				Object.assign( more.style, {
					gridColumn: 'span 3',
					height: '28px',
					borderRadius: '4px',
					cursor: 'pointer'
				} );
				paletteEl.appendChild( more );

				// "Clear" button
				const clearBtn = document.createElement( 'button' );
				clearBtn.type = 'button';
				clearBtn.textContent = 'Clear';
				Object.assign( clearBtn.style, {
					gridColumn: 'span 3',
					height: '28px',
					borderRadius: '4px',
					cursor: 'pointer'
				} );
				clearBtn.addEventListener( 'click', ev => {
					ev.preventDefault();
					removeColor();
					closePalette();
				} );
				paletteEl.appendChild( clearBtn );

				// native color input (one instance) - keep off-screen initially
				nativeInput = document.createElement( 'input' );
				nativeInput.type = 'color';
				Object.assign( nativeInput.style, {
					position: 'fixed',
					left: '-9999px',
					top: '0px',
					width: '1px',
					height: '1px',
					opacity: '0',
					border: '0',
					padding: '0',
					margin: '0',
					zIndex: '99999'
				} );
				nativeInput.addEventListener( 'input', () => {
					applyColor( nativeInput.value );
					closePalette();
				} );

				// wire "More…" to robust routine that moves native input under button then clicks it
				more.addEventListener( 'click', ev => {
					ev.preventDefault();
					ev.stopPropagation();

					// ensure native input exists
					if ( !nativeInput ) return;

					// compute btnRect if possible, else fallback center
					let btnRect = { left: window.innerWidth / 2, bottom: window.innerHeight / 2, width: 36, height: 24 };
					if ( button.element && typeof button.element.getBoundingClientRect === 'function' ) {
						try { btnRect = button.element.getBoundingClientRect(); } catch (e) { /* ignore */ }
					}

					const left = Math.max( 4, btnRect.left + window.scrollX );
					const top = ( btnRect.bottom + window.scrollY );

					Object.assign( nativeInput.style, {
						left: `${left}px`,
						top: `${top}px`,
						width: '36px',
						height: '36px',
						opacity: '0',
						zIndex: '99999'
					} );

					// focus then click to satisfy browser's user gesture requirement
					nativeInput.focus();
					try {
						nativeInput.click();
					} catch (err) {
						// fallback dispatch if needed
						nativeInput.dispatchEvent( new MouseEvent( 'click', { bubbles: true, cancelable: true, view: window } ) );
					}

					// return off-screen shortly after
					setTimeout( () => {
						nativeInput.style.left = '-9999px';
						nativeInput.style.top = '0px';
						nativeInput.style.width = '1px';
						nativeInput.style.height = '1px';
					}, 400 );
				} );

				// append to body
				document.body.appendChild( paletteEl );
				document.body.appendChild( nativeInput );

				// click outside handler (attach once)
				if ( !docClickAttached ) {
					document.addEventListener( 'click', docClickHandler );
					docClickAttached = true;
				}
			}

			function docClickHandler( ev ) {
				if ( !isOpen ) return;
				if ( !paletteEl ) return;
				if ( paletteEl.contains( ev.target ) ) return;
				// if button.element exists and contains target, ignore
				if ( button.element && button.element.contains && button.element.contains( ev.target ) ) return;
				closePalette();
			}

			function openPalette() {
				ensureDom();
				if ( !paletteEl ) return;
				// Show invisibly for measurement then reveal
				paletteEl.style.display = 'grid';
				paletteEl.style.visibility = 'hidden';
				positionPalette();
				paletteEl.style.visibility = 'visible';
				isOpen = true;
			}

			function closePalette() {
				if ( paletteEl ) paletteEl.style.display = 'none';
				isOpen = false;
			}

			function positionPalette() {
				if ( !paletteEl ) return;
				// don't assume button.element - fallback to center if missing
				let btnRect = { left: 8, bottom: 8 };
				if ( button.element && typeof button.element.getBoundingClientRect === 'function' ) {
					try { btnRect = button.element.getBoundingClientRect(); } catch (e) { /* ignore */ }
				}
				const paletteW = paletteEl.offsetWidth || 220;
				const top = ( btnRect.bottom || 8 ) + 6 + window.scrollY;
				let left = ( btnRect.left || 8 ) + window.scrollX;
				if ( left + paletteW > window.innerWidth - 8 ) left = Math.max( 8, window.innerWidth - paletteW - 8 );
				paletteEl.style.top = `${top}px`;
				paletteEl.style.left = `${left}px`;
			}

			// apply color to selected ranges or set typing attribute
			function applyColor( color ) {
				try {
					editor.model.change( writer => {
						const selection = editor.model.document.selection;
						if ( selection.isCollapsed ) {
							writer.setSelectionAttribute( 'fontColor', color );
						} else {
							for ( const range of selection.getRanges() ) {
								writer.setAttribute( 'fontColor', color, range );
							}
						}
					} );
					editor.editing.view.focus();
				} catch (err) {
					console.error( 'FontColor applyColor error', err );
				}
			}

			// remove color attribute
			function removeColor() {
				try {
					editor.model.change( writer => {
						const selection = editor.model.document.selection;
						if ( selection.isCollapsed ) {
							writer.removeSelectionAttribute( 'fontColor' );
						} else {
							for ( const range of selection.getRanges() ) {
								writer.removeAttribute( 'fontColor', range );
							}
						}
					} );
					editor.editing.view.focus();
				} catch (err) {
					console.error( 'FontColor removeColor error', err );
				}
			}

			// toggle palette
			button.on( 'execute', () => {
				try {
					if ( !isOpen ) openPalette(); else closePalette();
				} catch (err) {
					console.error( 'FontColor toggle error', err );
				}
			} );

			// update button indicator based on selection's fontColor (guard button.element)
			const updateButtonColor = () => {
				const sel = editor.model.document.selection;
				const current = sel && sel.getAttribute && sel.getAttribute( 'fontColor' );
				if ( button.element ) {
					if ( current ) {
						button.element.style.boxShadow = `inset 0 -4px 0 0 ${current}`;
					} else {
						button.element.style.boxShadow = '';
					}
				}
			};

			this.listenTo( editor.model.document.selection, 'change:attribute', updateButtonColor );
			this.listenTo( editor.model.document, 'change', updateButtonColor );

			// cleanup on destroy
			editor.on( 'destroy', () => {
				try {
					if ( paletteEl ) { paletteEl.remove(); paletteEl = null; }
					if ( nativeInput ) { nativeInput.remove(); nativeInput = null; }
					if ( docClickAttached ) { document.removeEventListener( 'click', docClickHandler ); docClickAttached = false; }
				} catch (e) { /* noop */ }
			} );

			return button;
		} );

		// optional command to remove color
		editor.commands.add( 'removeFontColor', {
			execute() {
				editor.model.change( writer => {
					const selection = editor.model.document.selection;
					if ( selection.isCollapsed ) {
						writer.removeSelectionAttribute( 'fontColor' );
					} else {
						for ( const range of selection.getRanges() ) {
							writer.removeAttribute( 'fontColor', range );
						}
					}
				} );
			}
		} );
	}
}

// class ImageCarousel extends Plugin {
// 	init() {
// 		const editor = this.editor;
// 		try {
// 			editor.model.schema.register( 'imageCarousel', {
// 				allowWhere: '$block',
// 				isObject: true,
// 				allowAttributes: [ 'srcs' ]
// 			} );
// 		} catch (e) {
// 			console.error( 'ImageCarousel: schema registration failed', e );
// 			return;
// 		}

// 		editor.conversion.for( 'downcast' ).elementToElement( {
// 			model: 'imageCarousel',
// 			view: ( modelElement, { writer } ) => {
// 				const srcsAttr = modelElement.getAttribute( 'srcs' ) || '[]';
// 				let srcs = [];
// 				try { srcs = JSON.parse( srcsAttr ); } catch (e) { /* ignore */ }

// 				const container = writer.createContainerElement( 'div', { class: 'ck-image-carousel', contenteditable: 'false' } );

// 				// track
// 				const track = writer.createContainerElement( 'div', { class: 'ck-carousel-track' } );
// 				writer.insert( writer.createPositionAt( container, 0 ), track );

// 				// slides
// 				for ( let i = 0; i < srcs.length; i++ ) {
// 					const imgEl = writer.createEmptyElement( 'img', {
// 						src: srcs[i],
// 						class: 'ck-carousel-slide',
// 						'data-index': i
// 					} );
// 					writer.insert( writer.createPositionAt( track, 'end' ), imgEl );
// 				}

// 				// prev/next buttons
// 				const prev = writer.createUIElement( 'button', { class: 'ck-carousel-prev', type: 'button', title: 'Previous' }, function( domDocument ) {
// 					const dom = this.toDomElement( domDocument );
// 					dom.textContent = '‹';
// 					return dom;
// 				} );
// 				const next = writer.createUIElement( 'button', { class: 'ck-carousel-next', type: 'button', title: 'Next' }, function( domDocument ) {
// 					const dom = this.toDomElement( domDocument );
// 					dom.textContent = '›';
// 					return dom;
// 				} );

// 				// Insert buttons after track
// 				writer.insert( writer.createPositionAt( container, 'end' ), prev );
// 				writer.insert( writer.createPositionAt( container, 'end' ), next );

// 				return container;
// 			}
// 		} );

// 		editor.conversion.for( 'upcast' ).elementToElement( {
// 			view: {
// 				name: 'div',
// 				classes: 'ck-image-carousel'
// 			},
// 			model: ( viewElement, { writer } ) => {
// 				// gather img srcs inside viewElement
// 				const imgs = Array.from( viewElement.querySelectorAll ? viewElement.querySelectorAll( 'img' ) : [] );
// 				const srcs = imgs.map( i => i.getAttribute( 'src' ) ).filter(Boolean);
// 				const modelEl = writer.createElement( 'imageCarousel', { srcs: JSON.stringify( srcs ) } );
// 				return modelEl;
// 			}
// 		} );

// 		editor.ui.componentFactory.add( 'imageCarousel', locale => {
// 			const button = new ButtonView( locale );
// 			button.set( { label: 'Image carousel', withText: false, tooltip: 'Insert image carousel' } );

// 			let fileInput = null;

// 			function ensureInput() {
// 				if ( fileInput ) return;
// 				fileInput = document.createElement( 'input' );
// 				fileInput.type = 'file';
// 				fileInput.accept = 'image/*';
// 				fileInput.multiple = true;
// 				fileInput.style.position = 'fixed';
// 				fileInput.style.left = '-9999px';
// 				document.body.appendChild( fileInput );

// 				fileInput.addEventListener( 'change', async () => {
// 					const files = Array.from( fileInput.files || [] );
// 					if ( files.length === 0 ) return;
// 					// read files as data URLs
// 					const srcs = await Promise.all( files.map( file => readFileAsDataURL( file ) ) );

// 					// insert into model as imageCarousel element
// 					editor.model.change( writer => {
// 						const carousel = writer.createElement( 'imageCarousel', { srcs: JSON.stringify( srcs ) } );
// 						// insert at selection position
// 						editor.model.insertContent( carousel );
// 					} );

// 					// init the in-DOM carousel behavior for the newly added element(s)
// 					// small delay to ensure DOM is updated
// 					setTimeout( () => initAllCarousels( document ), 50 );

// 					// reset input
// 					fileInput.value = '';
// 				} );
// 			}

// 			button.on( 'execute', () => {
// 				try {
// 					ensureInput();
// 					fileInput.click();
// 				} catch (err) {
// 					console.error( 'imageCarousel button error', err );
// 				}
// 			} );

// 			return button;
// 		} );

// 		editor.on( 'ready', () => {
// 			initAllCarousels( document );

// 			const editableElement = editor.ui.view.editable.element;
// 			if ( editableElement ) {
// 				const mo = new MutationObserver( ( mutations ) => {
// 					for ( const m of mutations ) {
// 						if ( m.addedNodes && m.addedNodes.length ) initAllCarousels( document );
// 					}
// 				} );
// 				mo.observe( editableElement, { childList: true, subtree: true } );

// 				editor.on( 'destroy', () => mo.disconnect() );
// 			}
// 		} );

// 		function readFileAsDataURL( file ) {
// 			return new Promise( ( resolve, reject ) => {
// 				const r = new FileReader();
// 				r.onload = () => resolve( r.result );
// 				r.onerror = reject;
// 				r.readAsDataURL( file );
// 			} );
// 		}

	
// 		function initAllCarousels( rootDoc ) {
// 			const carousels = (rootDoc || document).querySelectorAll( '.ck-image-carousel' );
// 			carousels.forEach( initCarousel );
// 		}

// 		function initCarousel( container ) {
// 			if ( container._ckCarouselInit ) return;
// 			container._ckCarouselInit = true;

// 			const track = container.querySelector( '.ck-carousel-track' );
// 			if ( !track ) return;
// 			const slides = Array.from( track.querySelectorAll( 'img.ck-carousel-slide' ) );
// 			if ( slides.length === 0 ) return;

// 			let current = 0;
// 			slides.forEach( (s, i) => {
// 				s.style.display = i === 0 ? 'block' : 'none';
// 				s.style.maxWidth = '100%';
// 				s.style.height = 'auto';
// 			} );

// 			container.style.position = 'relative';
// 			container.style.maxWidth = '600px';
// 			container.style.margin = '8px 0';
// 			track.style.overflow = 'hidden';

// 			const prevBtn = container.querySelector( '.ck-carousel-prev' );
// 			const nextBtn = container.querySelector( '.ck-carousel-next' );
// 			if ( prevBtn ) {
// 				prevBtn.style.position = 'absolute';
// 				prevBtn.style.left = '6px';
// 				prevBtn.style.top = '50%';
// 				prevBtn.style.transform = 'translateY(-50%)';
// 				prevBtn.style.zIndex = '10';
// 				prevBtn.style.background = 'rgba(0,0,0,0.35)';
// 				prevBtn.style.color = '#fff';
// 				prevBtn.style.border = 'none';
// 				prevBtn.style.width = '30px';
// 				prevBtn.style.height = '36px';
// 				prevBtn.style.borderRadius = '4px';
// 			}
// 			if ( nextBtn ) {
// 				nextBtn.style.position = 'absolute';
// 				nextBtn.style.right = '6px';
// 				nextBtn.style.top = '50%';
// 				nextBtn.style.transform = 'translateY(-50%)';
// 				nextBtn.style.zIndex = '10';
// 				nextBtn.style.background = 'rgba(0,0,0,0.35)';
// 				nextBtn.style.color = '#fff';
// 				nextBtn.style.border = 'none';
// 				nextBtn.style.width = '30px';
// 				nextBtn.style.height = '36px';
// 				nextBtn.style.borderRadius = '4px';
// 			}

// 			function showIndex( idx ) {
// 				if ( idx < 0 ) idx = slides.length - 1;
// 				if ( idx >= slides.length ) idx = 0;
// 				slides.forEach( (s, i) => s.style.display = i === idx ? 'block' : 'none' );
// 				current = idx;
// 			}

// 			if ( prevBtn ) {
// 				prevBtn.addEventListener( 'click', (ev) => {
// 					ev.preventDefault();
// 					showIndex( current - 1 );
// 				} );
// 			}
// 			if ( nextBtn ) {
// 				nextBtn.addEventListener( 'click', (ev) => {
// 					ev.preventDefault();
// 					showIndex( current + 1 );
// 				} );
// 			}

// 			container.tabIndex = 0;
// 			container.addEventListener( 'keydown', (ev) => {
// 				if ( ev.key === 'ArrowLeft' ) { ev.preventDefault(); showIndex( current - 1 ); }
// 				if ( ev.key === 'ArrowRight' ) { ev.preventDefault(); showIndex( current + 1 ); }
// 			} );

// 			let touchStartX = 0;
// 			container.addEventListener( 'touchstart', (ev) => {
// 				if ( ev.touches && ev.touches[0] ) touchStartX = ev.touches[0].clientX;
// 			} );
// 			container.addEventListener( 'touchend', (ev) => {
// 				const endX = ev.changedTouches && ev.changedTouches[0] && ev.changedTouches[0].clientX;
// 				if ( !endX ) return;
// 				const diff = endX - touchStartX;
// 				if ( Math.abs( diff ) > 30 ) {
// 					if ( diff > 0 ) showIndex( current - 1 ); else showIndex( current + 1 );
// 				}
// 			} );
// 		}
// 	}
// }


class ImageCarouselOld extends Plugin {
    init() {
        const editor = this.editor;
        try {
            editor.model.schema.register( 'imageCarousel', {
                allowWhere: '$block',
                isObject: true,
                allowAttributes: [ 'srcs' ]
            } );
        } catch (e) {
            console.error( 'ImageCarousel: schema registration failed', e );
            return;
        }

        editor.conversion.for( 'downcast' ).elementToElement( {
            model: 'imageCarousel',
            view: ( modelElement, { writer } ) => {
                const srcsAttr = modelElement.getAttribute( 'srcs' ) || '[]';
                let srcs = [];
                try { srcs = JSON.parse( srcsAttr ); } catch (e) { /* ignore */ }

                // The UI elements (buttons) must be UI elements, not container elements,
                // so the user can interact with them in the editing view.
                const container = writer.createContainerElement( 'div', { class: 'ck-image-carousel', contenteditable: 'false' } );

                // track
                const track = writer.createContainerElement( 'div', { class: 'ck-carousel-track' } );
                writer.insert( writer.createPositionAt( container, 0 ), track );

                // slides
                for ( let i = 0; i < srcs.length; i++ ) {
                    const imgEl = writer.createEmptyElement( 'img', {
                        src: srcs[i],
                        class: 'ck-carousel-slide',
                        'data-index': i
                    } );
                    writer.insert( writer.createPositionAt( track, 'end' ), imgEl );
                }

                // prev/next buttons (Must be UI elements to work in the editing view)
                const prev = writer.createUIElement( 'button', { class: 'ck-carousel-prev', type: 'button', title: 'Previous' }, function( domDocument ) {
                    const dom = this.toDomElement( domDocument );
                    dom.textContent = '‹';
                    return dom;
                } );
                const next = writer.createUIElement( 'button', { class: 'ck-carousel-next', type: 'button', title: 'Next' }, function( domDocument ) {
                    const dom = this.toDomElement( domDocument );
                    dom.textContent = '›';
                    return dom;
                } );

                // Insert buttons after track
                writer.insert( writer.createPositionAt( container, 'end' ), prev );
                writer.insert( writer.createPositionAt( container, 'end' ), next );

                return container;
            }
        } );

        editor.conversion.for( 'upcast' ).elementToElement( {
            view: {
                name: 'div',
                classes: 'ck-image-carousel'
            },
            model: ( viewElement, { writer } ) => {
                // gather img srcs inside viewElement
                const imgs = Array.from( viewElement.querySelectorAll ? viewElement.querySelectorAll( 'img' ) : [] );
                const srcs = imgs.map( i => i.getAttribute( 'src' ) ).filter(Boolean);
                const modelEl = writer.createElement( 'imageCarousel', { srcs: JSON.stringify( srcs ) } );
                return modelEl;
            }
        } );

        // *** FIX: Changed component name to match the desired toolbar button name: 'imageCarousel' ***
        editor.ui.componentFactory.add( 'imageCarousel', locale => {
            const button = new ButtonView( locale );
            button.set( { label: '🖼️ Carousel', withText: true, tooltip: 'Insert image carousel' } );

            let fileInput = null;

            function ensureInput() {
                if ( fileInput ) return;
                fileInput = document.createElement( 'input' );
                fileInput.type = 'file';
                fileInput.accept = 'image/*';
                fileInput.multiple = true;
                fileInput.style.position = 'fixed';
                fileInput.style.left = '-9999px';
                document.body.appendChild( fileInput );

                fileInput.addEventListener( 'change', async () => {
                    const files = Array.from( fileInput.files || [] );
                    if ( files.length === 0 ) return;
                    // read files as data URLs
                    const srcs = await Promise.all( files.map( file => readFileAsDataURL( file ) ) );

                    // insert into model as imageCarousel element
                    editor.model.change( writer => {
                        const carousel = writer.createElement( 'imageCarousel', { srcs: JSON.stringify( srcs ) } );
                        // insert at selection position
                        editor.model.insertContent( carousel );
                    } );

                    // init the in-DOM carousel behavior for the newly added element(s)
                    // small delay to ensure DOM is updated
                    setTimeout( () => initAllCarousels( editor.editing.view.document.getRoot().element.get
                        ? editor.editing.view.document.getRoot().element.getDomElement().ownerDocument
                        : document // Fallback
                    ), 50 );

                    // reset input
                    fileInput.value = '';
                } );
            }

            button.on( 'execute', () => {
                try {
                    ensureInput();
                    fileInput.click();
                } catch (err) {
                    console.error( 'imageCarousel button error', err );
                }
            } );

            // Cleanup on destroy
            editor.on( 'destroy', () => {
                if ( fileInput ) {
                    fileInput.remove();
                    fileInput = null;
                }
            });

            return button;
        } );

        // This ensures existing carousels are initialized when the editor loads.
        editor.on( 'ready', () => {
            const editableElement = editor.ui.view.editable.element;
            const rootDoc = editableElement ? editableElement.ownerDocument : document;
            
            initAllCarousels( rootDoc );

            // Mutation observer to handle newly added carousels in the editing view
            if ( editableElement ) {
                const mo = new MutationObserver( ( mutations ) => {
                    for ( const m of mutations ) {
                        if ( m.addedNodes && m.addedNodes.length ) {
                            // Only call init for the elements actually added, or generally on the editable root
                            initAllCarousels( m.target ); 
                        }
                    }
                } );
                // Observe the editable element for changes to its children and subtree
                mo.observe( editableElement, { childList: true, subtree: true } );

                editor.on( 'destroy', () => mo.disconnect() );
            }
        } );

        function readFileAsDataURL( file ) {
            return new Promise( ( resolve, reject ) => {
                const r = new FileReader();
                r.onload = () => resolve( r.result );
                r.onerror = reject;
                r.readAsDataURL( file );
            } );
        }

        // Changed rootDoc to a DOM element for querying descendants
        function initAllCarousels( rootElement ) {
             // Query the editable element or the document for carousels
            const carousels = (rootElement.querySelectorAll ? rootElement.querySelectorAll( '.ck-image-carousel' ) : []);
            carousels.forEach( initCarousel );
        }

        // The interactive DOM logic for the carousel
        function initCarousel( container ) {
            if ( container._ckCarouselInit ) return;
            container._ckCarouselInit = true;

            const track = container.querySelector( '.ck-carousel-track' );
            if ( !track ) return;
            const slides = Array.from( track.querySelectorAll( 'img.ck-carousel-slide' ) );
            if ( slides.length === 0 ) return;

            let current = 0;
            slides.forEach( (s, i) => {
                s.style.display = i === 0 ? 'block' : 'none';
                s.style.maxWidth = '100%';
                s.style.height = 'auto';
            } );

            container.style.position = 'relative';
            container.style.maxWidth = '600px';
            container.style.margin = '8px 0';
            track.style.overflow = 'hidden';

            const prevBtn = container.querySelector( '.ck-carousel-prev' );
            const nextBtn = container.querySelector( '.ck-carousel-next' );
            if ( prevBtn ) {
                prevBtn.style.position = 'absolute';
                prevBtn.style.left = '6px';
                prevBtn.style.top = '50%';
                prevBtn.style.transform = 'translateY(-50%)';
                prevBtn.style.zIndex = '10';
                prevBtn.style.background = 'rgba(0,0,0,0.35)';
                prevBtn.style.color = '#fff';
                prevBtn.style.border = 'none';
                prevBtn.style.width = '30px';
                prevBtn.style.height = '36px';
                prevBtn.style.borderRadius = '4px';
            }
            if ( nextBtn ) {
                nextBtn.style.position = 'absolute';
                nextBtn.style.right = '6px';
                nextBtn.style.top = '50%';
                nextBtn.style.transform = 'translateY(-50%)';
                nextBtn.style.zIndex = '10';
                nextBtn.style.background = 'rgba(0,0,0,0.35)';
                nextBtn.style.color = '#fff';
                nextBtn.style.border = 'none';
                nextBtn.style.width = '30px';
                nextBtn.style.height = '36px';
                nextBtn.style.borderRadius = '4px';
            }

            function showIndex( idx ) {
                if ( idx < 0 ) idx = slides.length - 1;
                if ( idx >= slides.length ) idx = 0;
                slides.forEach( (s, i) => s.style.display = i === idx ? 'block' : 'none' );
                current = idx;
            }

            if ( prevBtn ) {
                prevBtn.addEventListener( 'click', (ev) => {
                    ev.preventDefault();
                    showIndex( current - 1 );
                } );
            }
            if ( nextBtn ) {
                nextBtn.addEventListener( 'click', (ev) => {
                    ev.preventDefault();
                    showIndex( current + 1 );
                } );
            }

            container.tabIndex = 0;
            container.addEventListener( 'keydown', (ev) => {
                if ( ev.key === 'ArrowLeft' ) { ev.preventDefault(); showIndex( current - 1 ); }
                if ( ev.key === 'ArrowRight' ) { ev.preventDefault(); showIndex( current + 1 ); }
            } );

            let touchStartX = 0;
            container.addEventListener( 'touchstart', (ev) => {
                if ( ev.touches && ev.touches[0] ) touchStartX = ev.touches[0].clientX;
            } );
            container.addEventListener( 'touchend', (ev) => {
                const endX = ev.changedTouches && ev.changedTouches[0] && ev.changedTouches[0].clientX;
                if ( !endX ) return;
                const diff = endX - touchStartX;
                if ( Math.abs( diff ) > 30 ) {
                    if ( diff > 0 ) showIndex( current - 1 ); else showIndex( current + 1 );
                }
            } );
        }
    }
}


class ImageCarousel extends Plugin {
    init() {
        const editor = this.editor;
        try {
            editor.model.schema.register( 'imageCarousel', {
                allowWhere: '$block',
                isObject: true,
                allowAttributes: [ 'srcs' ]
            } );
        } catch (e) {
            console.error( 'ImageCarousel: schema registration failed', e );
            return;
        }

        editor.conversion.for( 'downcast' ).elementToElement( {
            model: 'imageCarousel',
            view: ( modelElement, { writer } ) => {
                const srcsAttr = modelElement.getAttribute( 'srcs' ) || '[]';
                let srcs = [];
                try { srcs = JSON.parse( srcsAttr ); } catch (e) { /* ignore */ }

                const container = writer.createContainerElement( 'div', { class: 'ck-image-carousel', contenteditable: 'false' } );

                // track
                const track = writer.createContainerElement( 'div', { class: 'ck-carousel-track' } );
                writer.insert( writer.createPositionAt( container, 0 ), track );

                // slides
                for ( let i = 0; i < srcs.length; i++ ) {
                    const imgEl = writer.createEmptyElement( 'img', {
                        src: srcs[i],
                        class: 'ck-carousel-slide',
                        'data-index': i
                    } );
                    writer.insert( writer.createPositionAt( track, 'end' ), imgEl );
                }

                // prev/next buttons
                const prev = writer.createUIElement( 'button', { class: 'ck-carousel-prev', type: 'button', title: 'Previous' }, function( domDocument ) {
                    const dom = this.toDomElement( domDocument );
                    dom.textContent = '‹';
                    return dom;
                } );
                const next = writer.createUIElement( 'button', { class: 'ck-carousel-next', type: 'button', title: 'Next' }, function( domDocument ) {
                    const dom = this.toDomElement( domDocument );
                    dom.textContent = '›';
                    return dom;
                } );

                // Insert buttons after track
                writer.insert( writer.createPositionAt( container, 'end' ), prev );
                writer.insert( writer.createPositionAt( container, 'end' ), next );

                // ⭐ NEW: Add the indicator dots container
                const dotsContainer = writer.createUIElement( 'div', { class: 'ck-carousel-dots' } );
                writer.insert( writer.createPositionAt( container, 'end' ), dotsContainer );
                
                return container;
            }
        } );

        editor.conversion.for( 'upcast' ).elementToElement( {
            view: {
                name: 'div',
                classes: 'ck-image-carousel'
            },
            model: ( viewElement, { writer } ) => {
                // gather img srcs inside viewElement
                const imgs = Array.from( viewElement.querySelectorAll ? viewElement.querySelectorAll( 'img' ) : [] );
                const srcs = imgs.map( i => i.getAttribute( 'src' ) ).filter(Boolean);
                const modelEl = writer.createElement( 'imageCarousel', { srcs: JSON.stringify( srcs ) } );
                return modelEl;
            }
        } );

        editor.ui.componentFactory.add( 'imageCarousel', locale => {
            const button = new ButtonView( locale );
            button.set( { label: '🖼️ Carousel', withText: true, tooltip: 'Insert image carousel' } );

            let fileInput = null;

            function ensureInput() {
                if ( fileInput ) return;
                fileInput = document.createElement( 'input' );
                fileInput.type = 'file';
                fileInput.accept = 'image/*';
                fileInput.multiple = true;
                fileInput.style.position = 'fixed';
                fileInput.style.left = '-9999px';
                document.body.appendChild( fileInput );

                fileInput.addEventListener( 'change', async () => {
                    const files = Array.from( fileInput.files || [] );
                    if ( files.length === 0 ) return;
                    // read files as data URLs
                    const srcs = await Promise.all( files.map( file => readFileAsDataURL( file ) ) );

                    // insert into model as imageCarousel element
                    editor.model.change( writer => {
                        const carousel = writer.createElement( 'imageCarousel', { srcs: JSON.stringify( srcs ) } );
                        // insert at selection position
                        editor.model.insertContent( carousel );
                    } );

                    // init the in-DOM carousel behavior for the newly added element(s)
                    setTimeout( () => initAllCarousels( document ), 50 );

                    // reset input
                    fileInput.value = '';
                } );
            }

            button.on( 'execute', () => {
                try {
                    ensureInput();
                    fileInput.click();
                } catch (err) {
                    console.error( 'imageCarousel button error', err );
                }
            } );
            
            editor.on( 'destroy', () => {
                if ( fileInput ) {
                    fileInput.remove();
                    fileInput = null;
                }
            });

            return button;
        } );

        editor.on( 'ready', () => {
            const editableElement = editor.ui.view.editable.element;
            const rootDoc = editableElement ? editableElement.ownerDocument : document;
            
            initAllCarousels( rootDoc );

            const mo = new MutationObserver( ( mutations ) => {
                for ( const m of mutations ) {
                    if ( m.addedNodes && m.addedNodes.length ) {
                        initAllCarousels( m.target ); 
                    }
                }
            } );
            mo.observe( editableElement, { childList: true, subtree: true } );

            editor.on( 'destroy', () => mo.disconnect() );
        } );

        function readFileAsDataURL( file ) {
            return new Promise( ( resolve, reject ) => {
                const r = new FileReader();
                r.onload = () => resolve( r.result );
                r.onerror = reject;
                r.readAsDataURL( file );
            } );
        }

        function initAllCarousels( rootElement ) {
            const carousels = (rootElement.querySelectorAll ? rootElement.querySelectorAll( '.ck-image-carousel' ) : []);
            carousels.forEach( initCarousel );
        }

        function initCarousel( container ) {
            if ( container._ckCarouselInit ) return;
            container._ckCarouselInit = true;

            const track = container.querySelector( '.ck-carousel-track' );
            if ( !track ) return;
            const slides = Array.from( track.querySelectorAll( 'img.ck-carousel-slide' ) );
            if ( slides.length === 0 ) return;

            let current = 0;
            
            container.style.position = 'relative';
            container.style.maxWidth = '600px';
            container.style.margin = '8px 0';
            track.style.overflow = 'hidden';

            const prevBtn = container.querySelector( '.ck-carousel-prev' );
            const nextBtn = container.querySelector( '.ck-carousel-next' );
            const dotsContainer = container.querySelector( '.ck-carousel-dots' ); // ⭐ NEW: Get dots container

            // ⭐ NEW: Add base styles to dots container
            if ( dotsContainer ) {
                Object.assign( dotsContainer.style, {
                    display: 'flex',
                    justifyContent: 'center',
                    padding: '8px 0',
                    gap: '6px'
                } );
            }

            // ⭐ NEW: Function to update both slide visibility and dot state
            function showIndex( idx ) {
                if ( idx < 0 ) idx = slides.length - 1;
                if ( idx >= slides.length ) idx = 0;
                
                slides.forEach( (s, i) => {
                    s.style.display = i === idx ? 'block' : 'none';
                    s.style.maxWidth = '100%';
                    s.style.height = 'auto';
                } );
                
                current = idx;

                // ⭐ NEW: Update dot state
                if ( dotsContainer ) {
                    const dots = Array.from( dotsContainer.children );
                    dots.forEach( (dot, i) => {
                        dot.style.backgroundColor = i === current ? '#333' : '#bbb';
                    } );
                }
            }
            
            // ⭐ NEW: Create dots
            if ( dotsContainer ) {
                for ( let i = 0; i < slides.length; i++ ) {
                    const dot = document.createElement( 'button' );
                    dot.type = 'button';
                    dot.setAttribute( 'data-slide-to', i );
                    dot.title = `Go to slide ${i + 1}`;
                    Object.assign( dot.style, {
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '0',
                        margin: '0',
                        backgroundColor: i === current ? '#333' : '#bbb',
                        transition: 'background-color 0.2s'
                    } );
                    dot.addEventListener( 'click', (ev) => {
                        ev.preventDefault();
                        showIndex( i );
                    } );
                    dotsContainer.appendChild( dot );
                }
            }
            
            // Initialize visibility and dot state
            showIndex(0);

            // Styling for navigation buttons
            if ( prevBtn ) {
                Object.assign( prevBtn.style, {
                    position: 'absolute',
                    left: '6px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: '10',
                    background: 'rgba(0,0,0,0.35)',
                    color: '#fff',
                    border: 'none',
                    width: '30px',
                    height: '36px',
                    borderRadius: '4px',
                } );
                prevBtn.addEventListener( 'click', (ev) => {
                    ev.preventDefault();
                    showIndex( current - 1 );
                } );
            }
            if ( nextBtn ) {
                Object.assign( nextBtn.style, {
                    position: 'absolute',
                    right: '6px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: '10',
                    background: 'rgba(0,0,0,0.35)',
                    color: '#fff',
                    border: 'none',
                    width: '30px',
                    height: '36px',
                    borderRadius: '4px',
                } );
                nextBtn.addEventListener( 'click', (ev) => {
                    ev.preventDefault();
                    showIndex( current + 1 );
                } );
            }

            // Keyboard and touch events (using the updated showIndex)
            container.tabIndex = 0;
            container.addEventListener( 'keydown', (ev) => {
                if ( ev.key === 'ArrowLeft' ) { ev.preventDefault(); showIndex( current - 1 ); }
                if ( ev.key === 'ArrowRight' ) { ev.preventDefault(); showIndex( current + 1 ); }
            } );

            let touchStartX = 0;
            container.addEventListener( 'touchstart', (ev) => {
                if ( ev.touches && ev.touches[0] ) touchStartX = ev.touches[0].clientX;
            } );
            container.addEventListener( 'touchend', (ev) => {
                const endX = ev.changedTouches && ev.changedTouches[0] && ev.changedTouches[0].clientX;
                if ( !endX ) return;
                const diff = endX - touchStartX;
                if ( Math.abs( diff ) > 30 ) {
                    if ( diff > 0 ) showIndex( current - 1 ); else showIndex( current + 1 );
                }
            } );
        }
    }
}

ClassicEditor
	.create( document.querySelector( '#editor' ), {
		plugins: [ Essentials, Paragraph, Heading, List, Bold, Italic, Timestamp, FontColor, ImageCarousel],
		toolbar: [ 'heading', 'bold', 'italic', 'numberedList', 'bulletedList', 'timestamp', 'fontColor' ,'imageCarousel'],
		licenseKey: 'GPL'
	} )
	.then( editor => {
		console.log( 'Editor initialized', editor );
	} )
	.catch( error => {
		console.error( error.stack );
	} );
