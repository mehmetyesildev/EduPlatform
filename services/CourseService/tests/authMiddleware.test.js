import { jest } from '@jest/globals';
import { requireAuth } from '../src/middlewares/authMiddleware.js';

describe('Auth Middleware Unit Tests', () => {
    it('Token gönderilmezse 401 dönmeli ve sonraki katmana (next) geçmemeli', () => {
        
        const req = { headers: {}, query: {} }; 
        
        const res = { 
            status: jest.fn().mockReturnThis(), 
            json: jest.fn() 
        };
        const next = jest.fn();

        requireAuth(req, res, next);

        // Metin (string) aramıyoruz, sadece 401 durum kodunu ve işleyişi test ediyoruz!
        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled(); 
    });
});