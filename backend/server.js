const pool = require('./db')
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

//api endpoints

//creating new expense

app.get('/api/expenses', async (req,res) => {
	try{
		const result = await pool.query(
			`SELECT * FROM expenses
			ORDER BY expense_month ASC`
		); 

		res.json(result.rows);

	}catch(err){
		console.error(err.message);
		res.status(500).json({error:err.message});
	}


});

app.post('/api/expenses', async (req,res) => {
	try{
		const{
			groceries,
			rent,
			entertainment,
			car,
			insurance,
			utilities,
			expense_month
		} = req.body;

		const result = await pool.query(
			`INSERT INTO expenses
			(groceries, rent, entertainment, car, insurance, utilities, expense_month)
			VALUES ($1, $2, $3, $4, $5, $6, $7)
			RETURNING *`,
			[
				groceries ?? 0,
				rent ?? 0,
				entertainment ?? 0,
				car ?? 0,
				insurance ?? 0,
				utilities ?? 0,
				expense_month
			]
		);
		res.status(201).json(result.rows[0]);

	} catch(err) {
		console.error(err.message);
		res.status(500).json({error: err.message});
	}
});

//Update expense

app.put('/api/expenses/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const {
            groceries,
            rent,
            entertainment,
            car,
            insurance,
            utilities,
            expense_month
        } = req.body;

        const result = await pool.query(
            `UPDATE expenses
             SET groceries = $1,
                 rent = $2,
                 entertainment = $3,
                 car = $4,
                 insurance = $5,
                 utilities = $6,
                 expense_month = $7
             WHERE id = $8
             RETURNING *`,
            [
                groceries ?? 0,
                rent ?? 0,
                entertainment ?? 0,
                car ?? 0,
                insurance ?? 0,
                utilities ?? 0,
                expense_month,
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Expense info not found'
            });
        }

        res.json(result.rows[0]);

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: err.message });
    }
});

//Delete expense
app.delete('/api/expenses/:id', async (req,res) => {
	try{
		const { id } = req.params;

		const result = await pool.query(
			`DELETE FROM expenses WHERE id = $1 RETURNING *`,
			[id]
		);

		if (result.rows.length === 0) {
			return res.status(404).json({
				error: 'Expense info not found'
			});
		}

		res.json({
			message: 'Expense deleted',
			deleted: result.rows[0]
		});
	}catch (err) {
		console.error(err.message);
		res.status(500).json({error: err.message});
	}

});

//backend health checks

app.get('/api/health', (req, res) => {
	    res.json({ message: 'Backend connected!' });
});

app.get('/api/database', async (req,res) => {
	try {
		const result = await pool.query('SELECT NOW()');

		res.json({
			message: 'Database Connected',
			time: result.rows[0].now
		});
	} catch (err) {
		console.log(err.message);
		res.status(500).json({
			error: 'Database failed to connect'
		});
	}
});

app.get('/api/test-db', async (req,res) => {
	try {
		const result = await pool.query(
			'SELECT * FROM expenses'
		);

		res.json(result.rows);

	} catch(err){
		console.error('Db error:', err.message);
		res.status(500).json({error: err.message});
	}

});

//expense calculation
app.get('/api/expenses/total', async (req,res) =>{
	try{
		const result = await pool.query(
			`SELECT
				COALESCE(Groceries, 0) +
				COALESCE(Rent, 0) +
				COALESCE(Entertainment, 0) +
				COALESCE(Car, 0) +
				COALESCE(Insurance, 0) +
				COALESCE(Utilities, 0) AS total
			FROM expenses
			WHERE id = 1
			`
		);

		if(result.rows.length === 0) {
			return res.status(404).json({
				error: 'expenses not found'
			});

		}

		res.json({
			total: Number(result.rows[0].total)
		});

	} catch(err){
		console.error(err.message);
		res.status(500).json({
			error: 'could not calculate'
		});
		
	}
});


app.get('/api/expenses/monthly', async (req,res) => {
	try{
		const result = await pool.query(
            `SELECT
                expense_month,
                COALESCE(groceries, 0) AS groceries,
                COALESCE(rent, 0) AS rent,
                COALESCE(entertainment, 0) AS entertainment,
                COALESCE(car, 0) AS car,
                COALESCE(insurance, 0) AS insurance,
                COALESCE(utilities, 0) AS utilities
             FROM expenses
             WHERE expense_month IS NOT NULL
             ORDER BY expense_month ASC`
		);

		res.json(result.rows);

	} catch (err) {
		console.error(err.message);
		res.status(500).json({error: err.message});
	}
});

const PORT = 8000;

app.patch('/api/expenses/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { category, amount } = req.body;

        const allowedCategories = [
            'groceries',
            'rent',
            'entertainment',
            'car',
            'insurance',
            'utilities',
			'expense_month'
        ];

        if (!allowedCategories.includes(category)) {
            return res.status(400).json({ error: 'Invalid category' });
        }

        if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
            return res.status(400).json({ error: 'Invalid amount' });
        }

        const result = await pool.query(
            `UPDATE expenses
             SET ${category} = ${category} + $1
             WHERE id = $2
             RETURNING *`,
            [amount, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Expense not found' });
        }

        res.json(result.rows[0]);

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
	    console.log(`Server running on port ${PORT}`);
});

