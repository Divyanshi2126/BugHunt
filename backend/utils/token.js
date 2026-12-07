import jwt from 'jsonwebtoken';
export default function makeToken(user){ if(!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured.'); return jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:'7d'}); }
