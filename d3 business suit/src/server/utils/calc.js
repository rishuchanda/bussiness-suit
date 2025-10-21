export const calculateTotals = (items = [], discount = 0, taxRate = 0) => {
  const subtotal = items.reduce((acc, item) => acc + (item.quantity * item.rate), 0);
  const discountedSubtotal = subtotal - discount;
  const tax = discountedSubtotal * (taxRate / 100);
  const total = discountedSubtotal + tax;

  return { subtotal, discount, tax, total };
};