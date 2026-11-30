import "./ExpenseTable.css";


function ExpenseTable({ expenses, selectedExpense, onSelect }) {

    // Calculate the total of all six expense categories
    const calculateTotal = (expense) => {
        return (
            Number(expense.groceries || 0) +
            Number(expense.rent || 0) +
            Number(expense.entertainment || 0) +
            Number(expense.car || 0) +
            Number(expense.insurance || 0) +
            Number(expense.utilities || 0)
        );
    };

    // Format the month for display
const formatMonth = (date) => {
    if (!date) return "Not set";

    // Extract YYYY-MM-DD regardless of timestamp format
    const dateOnly = String(date).slice(0, 10);

    const [year, month] = dateOnly.split("-");

    if (!year || !month) return "Invalid date";

    const monthNames = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
    ];

    return `${monthNames[Number(month) - 1]} ${year}`;
};

    // Format numbers as currency
    const formatMoney = (amount) => {
        return Number(amount || 0).toLocaleString("en-US", {
            style: "currency",
            currency: "USD"
        });
    };

    return (
        <div className="expense-table-container">
            <table className="expense-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Month</th>
                        <th>Groceries</th>
                        <th>Rent</th>
                        <th>Entertainment</th>
                        <th>Car</th>
                        <th>Insurance</th>
                        <th>Utilities</th>
                        <th>Total</th>
                    </tr>
                </thead>

                <tbody>
                    {expenses.map((expense) => (
                        <tr
                            key={expense.id}
                            onClick={() => onSelect(expense)}
                            className={
                                selectedExpense?.id === expense.id
                                    ? "selected-row"
                                    : ""
                            }
                        >
                            <td>{expense.id}</td>
                            <td>{formatMonth(expense.expense_month)}</td>
                            <td>{formatMoney(expense.groceries)}</td>
                            <td>{formatMoney(expense.rent)}</td>
                            <td>{formatMoney(expense.entertainment)}</td>
                            <td>{formatMoney(expense.car)}</td>
                            <td>{formatMoney(expense.insurance)}</td>
                            <td>{formatMoney(expense.utilities)}</td>
                            <td className="total-cell">
                                {formatMoney(calculateTotal(expense))}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {expenses.length === 0 && (
                <p>No expense records found.</p>
            )}
        </div>
    );
}

export default ExpenseTable;
