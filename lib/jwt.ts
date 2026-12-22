import jwt from 'jsonwebtoken';

export interface JwtPayLoad {
    id: number,
    name: string
}

const JWT_SECRET = process.env.JWT_SECRET ?? 'nextblog-web-secret';

export function generateToken(payload: JwtPayLoad): string {
    return jwt.sign(payload,JWT_SECRET,{expiresIn:'7d'});
}


export function verifyToken(token: string|null|undefined): JwtPayLoad|null {
    if (!token) return null;

    try {
        const decoded = jwt.verify(token,JWT_SECRET);
        if (typeof decoded === 'object' && 'id' in decoded && 'name' in decoded) {
            return { id: decoded.id as number, name: decoded.name as string };
        }
        return null;
    }catch (error) {
        return null;
    }
}

