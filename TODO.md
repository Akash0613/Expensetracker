# TODO: Redesign Card UI with Different Styles and Colors

- [x] Implement neumorphism design for cards (soft shadows, light backgrounds, no borders)
- [x] Use new pastel color schemes for each card type
- [x] Add subtle icons or patterns via CSS
- [x] Maintain uniform height and vertical fill
- [x] Ensure responsiveness across devices

# TODO: Implement Excel Export Feature

- [x] Add SheetJS library to index.html
- [x] Implement exportToExcel function in script.js
- [x] Filter transactions by selected month
- [x] Export to .xlsx format with required fields: Date, Type, Amount, Category, Notes
- [x] Set sheet name to "Transactions"
- [x] Generate filename as "Transaction_History_<Month>_<Year>.xlsx"
- [x] Trigger export on download button (⬇️) click
- [x] Ensure no page reload and maintain UX

# TODO: Implement Chart Visualization Popup

- [x] Add Chart.js library to index.html
- [x] Add chart modal HTML structure in index.html (modal with dropdown, close button, chart canvas)
- [x] Add CSS styles for chart modal, animations (fade-in/slide-in), dropdown, and responsive chart container in style.css
- [x] Implement JS logic in script.js: event listener for chartBtn, data aggregation function, chart rendering functions for bar and pie, dropdown change handler, modal show/hide with animations
- [x] Test modal opening, chart display, switching between bar/pie, and closing without affecting existing functions
