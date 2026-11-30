
import { useState, useEffect } from 'react';
import ExpenseTable from './components/ExpenseTable.jsx';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';



const emptyForm = {
    expense_month: '',
    groceries: '',
    rent: '',
    entertainment: '',
    car: '',
    insurance: '',
    utilities: ''
};

function App() {
    const [expenses, setExpenses] = useState([]);
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [error, setError] = useState('');
    const [monthlyData, setMonthlyData] = useState([]);
 
    // READ: Retrieve all monthly records
    const fetchExpenses = async () => {
        try {
            const response = await fetch(
                'http://localhost:8000/api/expenses'
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Could not retrieve records');
            }

            setExpenses(data);

        } catch (err) {
            setError(err.message);
            console.error('Error retrieving expenses:', err);
        }
    };

    useEffect(() => {
        fetchExpenses();
        fetchMonthlyData();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

const handleSelect = (expense) => {
    setSelectedExpense(expense);

    setForm({
        expense_month: String(expense.expense_month).slice(0, 7),
        groceries: expense.groceries ?? 0,
        rent: expense.rent ?? 0,
        entertainment: expense.entertainment ?? 0,
        car: expense.car ?? 0,
        insurance: expense.insurance ?? 0,
        utilities: expense.utilities ?? 0
    });
};

    const clearSelection = () => {
        setSelectedExpense(null);
        setForm(emptyForm);
        setError('');
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!form.expense_month) {
            setError('Please select a month.');
            return;
        }

        const categories = [
            'groceries',
            'rent',
            'entertainment',
            'car',
            'insurance',
            'utilities'
        ];

        // Convert form values into numbers
        const amounts = {};

        for (const category of categories) {
            const value = form[category];

            if (value !== '' && (!Number.isFinite(Number(value)) || Number(value) < 0)) {
                setError(`Enter a valid amount for ${category}.`);
                return;
            }

            amounts[category] = value === '' ? 0 : Number(value);
        }

        const record = {
            ...amounts,
            expense_month: `${form.expense_month}-01`
        };

        try {
            const isEditing = selectedExpense !== null;

            const url = isEditing
                ? `http://localhost:8000/api/expenses/${selectedExpense.id}`
                : 'http://localhost:8000/api/expenses';

            const response = await fetch(url, {
                method: isEditing ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(record)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Could not save record');
            }

            alert(isEditing
                ? 'Expense record updated!'
                : 'Expense record created!'
            );

            clearSelection();
            await fetchExpenses();
            await fetchMonthlyData();

        } catch (err) {
            setError(err.message);
            console.error('Save error:', err);
        }
    };

    // DELETE the selected record
    const handleDelete = async () => {
        if (!selectedExpense) {
            setError('Select a record before deleting.');
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to delete record ${selectedExpense.id}?`
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `http://localhost:8000/api/expenses/${selectedExpense.id}`,
                {
                    method: 'DELETE'
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Could not delete record');
            }

            alert('Expense record deleted!');

            clearSelection();
            await fetchExpenses();
            await fetchMonthlyData();

        } catch (err) {
            setError(err.message);
            console.error('Delete error:', err);
        }
    };

    const fetchMonthlyData = async () => {
        try{
            const response = await fetch(
                'http://localhost:8000/api/expenses/monthly'
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to Retrieve Data');
            }

            const formattedData = data.map((record) => {
                const date = String(record.expense_month).slice(0, 10);

                const [year, month] = date.split('-');

                const monthNames = [
                    'January', 'February', 'March', 'April',
                    'May', 'June', 'July', 'August',
                    'September', 'October', 'November', 'December'
                ];

                return {
                    month: `${monthNames[Number(month) - 1]} ${year}`,
                    groceries: Number(record.groceries),
                    rent: Number(record.rent),
                    entertainment: Number(record.entertainment),
                    car: Number(record.car),
                    insurance: Number(record.insurance),
                    utilities: Number(record.utilities),

                    total:
                        Number(record.groceries) +
                        Number(record.rent) +
                        Number(record.entertainment) +
                        Number(record.car) +
                        Number(record.insurance) +
                        Number(record.utilities)
                };
            });

            setMonthlyData(formattedData);
        } catch (error) {
            console.error('Error grabbing data', error);
        }

    };

    // Calculate the combined total across all monthly records
    const grandTotal = expenses.reduce((sum, expense) => {
        return sum +
            Number(expense.groceries || 0) +
            Number(expense.rent || 0) +
            Number(expense.entertainment || 0) +
            Number(expense.car || 0) +
            Number(expense.insurance || 0) +
            Number(expense.utilities || 0);
    }, 0);

    const averageCost = () => {
        if (expenses.length === 0) return 0;

        const total = expenses.reduce((sum, expense) => {
            return sum +
                Number(expense.groceries || 0) +
                Number(expense.rent || 0) +
                Number(expense.entertainment || 0) +
                Number(expense.car || 0) +
                Number(expense.insurance || 0) +
                Number(expense.utilities || 0);
        }, 0);

        return total / expenses.length;
    };

    return (
        <div style={{ padding: '30px' }}>

            <h1>Expense Tracker</h1>

            <h2>Monthly Expense Records</h2>

            <p>Click a row to select and edit a record.</p>

            <ExpenseTable
                expenses={expenses}
                selectedExpense={selectedExpense}
                onSelect={handleSelect}
            />

            <hr />

            <h2>
                {selectedExpense
                    ? `Editing Record #${selectedExpense.id}`
                    : 'Add Monthly Record'
                }
            </h2>

            <form onSubmit={handleSubmit}>

                <label>Expense Month</label>
                <br />

                <input
                    type="month"
                    name="expense_month"
                    value={form.expense_month}
                    onChange={handleChange}
                    required
                />

                <br /><br />

                <label>Groceries ($)</label>
                <br />
                <input
                    type="number"
                    name="groceries"
                    min="0"
                    step="0.01"
                    value={form.groceries}
                    onChange={handleChange}
                />

                <br /><br />

                <label>Rent ($)</label>
                <br />
                <input
                    type="number"
                    name="rent"
                    min="0"
                    step="0.01"
                    value={form.rent}
                    onChange={handleChange}
                />

                <br /><br />

                <label>Entertainment ($)</label>
                <br />
                <input
                    type="number"
                    name="entertainment"
                    min="0"
                    step="0.01"
                    value={form.entertainment}
                    onChange={handleChange}
                />

                <br /><br />

                <label>Car ($)</label>
                <br />
                <input
                    type="number"
                    name="car"
                    min="0"
                    step="0.01"
                    value={form.car}
                    onChange={handleChange}
                />

                <br /><br />

                <label>Insurance ($)</label>
                <br />
                <input
                    type="number"
                    name="insurance"
                    min="0"
                    step="0.01"
                    value={form.insurance}
                    onChange={handleChange}
                />

                <br /><br />

                <label>Utilities ($)</label>
                <br />
                <input
                    type="number"
                    name="utilities"
                    min="0"
                    step="0.01"
                    value={form.utilities}
                    onChange={handleChange}
                />

                <br /><br />

                <button type="submit">
                    {selectedExpense ? 'Update Record' : 'Add Record'}
                </button>

                {selectedExpense && (
                    <>
                        {' '}
                        <button type="button" onClick={handleDelete}>
                            Delete Record
                        </button>

                        {' '}
                        <button type="button" onClick={clearSelection}>
                            Clear Selection
                        </button>
                    </>
                )}

            </form>

            {error && (
                <p style={{ color: 'red' }}>{error}</p>
            )}

            <hr />

            <h2>Total Across All Months</h2>
            <h1>${grandTotal.toFixed(2)}</h1>
            <hr></hr>

            <h2>Average Spending Per Month</h2>
            <h1>${averageCost().toFixed(2)}</h1>

            <hr></hr>

            <div style={{width: '100%', height: 350}}>
                <h2>Total Expense Chart</h2>

                <ResponsiveContainer width='100%' height='100%'>
                    <LineChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" />

                        <XAxis dataKey="month" />
                        <YAxis 
                            tickFormatter={(value) => `$${value}`}
                        />

                        <Tooltip
                            formatter={(value) => `$${Number(value).toFixed(2)}`}
                        />

                        <Legend />

                        <Line   
                            type="monotone"
                            dataKey="total"
                            name="Total Expenses"
                            stroke="#004ef5"
                            strokeWidth={3}
                            activeDot={{ r:7 }}
                        
                            />

                    </LineChart>

                </ResponsiveContainer>
            </div>

            <br></br>
            <br></br>

            <div style={{ width: '100%', height: 400 }}>
                <h2>Total Expense By Category</h2>

                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" />

                        <XAxis dataKey="month" />

                        <YAxis
                            tickFormatter={(value) => `$${value}`}
                        />

                        <Tooltip
                            formatter={(value) => `$${Number(value).toFixed(2)}`}
                        />

                        <Legend />

                        <Line
                            type="monotone"
                            dataKey="groceries"
                            stroke="#2563eb"
                            name="Groceries"
                            strokeWidth={2}
                        />

                        <Line
                            type="monotone"
                            dataKey="rent"
                            stroke="#dc2626"
                            name="Rent"
                            strokeWidth={2}
                        />

                        <Line
                            type="monotone"
                            dataKey="entertainment"
                            stroke="#16a34a"
                            name="Entertainment"
                            strokeWidth={2}
                        />

                        <Line
                            type="monotone"
                            dataKey="car"
                            stroke="#9333ea"
                            name="Car"
                            strokeWidth={2}
                        />

                        <Line
                            type="monotone"
                            dataKey="insurance"
                            stroke="#ea580c"
                            name="Insurance"
                            strokeWidth={2}
                        />

                        <Line
                            type="monotone"
                            dataKey="utilities"
                            stroke="#0891b2"
                            name="Utilities"
                            strokeWidth={2}
                        />

                    </LineChart>
                </ResponsiveContainer>
            </div>


        </div>
    );
}

export default App;
