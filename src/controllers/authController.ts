import type { Request, Response } from 'express';
import { db } from '../db/connection.ts';
import { users, type NewUser } from '../db/schema.ts';
import { generateToken } from '../utils/jwt.ts';
import { comparePasswords, hashPassword } from '../utils/passwords.ts';
import { eq } from 'drizzle-orm';

export const register = async (req: Request<any, any, NewUser>, res: Response) => {
  try {
    const { email, username, password, firstName, lastName } = req.body;

    const hashedPassword = await hashPassword(password);

    const [user] = await db.insert(users).values({
      email,
      username,
      password: hashedPassword,
      firstName,
      lastName,
    }).
    returning({
      id: users.id,
      email: users.email,
      username: users.username,
      firstName: users.firstName,
      lastName: users.lastName,
      createdAt: users.createdAt,
    });

    const token = await generateToken({
      id: user.id,
      email: user.email,
      username: user.username,
    });

    return res.status(201).json({
      message: 'User created',
      user,
      token,
    });
  } catch (e) {
    console.error('Registration error', e);
    res.status(500).json({ error: 'Failed to create user' })
  }
}

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // no need to destctucture when find first
    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await comparePasswords(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
      // if an attacker we should check hits and rate validate here
    }

    const token = await generateToken({
      id: user.id,
      email: user.email,
      username: user.username,
    });

    return res.status(201).json({ 
      message: 'Login success',
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        createdAt: user.createdAt,
      },
      token,
     });
  } catch (e) {
    console.error('Login error', e);
    res.status(500).json({ error: 'Failed to login' });
  }
}