import { Router, Request, Response } from 'express';

export const ChannelRouter = Router();

ChannelRouter.get('/', (req: Request, res: Response) => {
  res.json({ message: 'List of Channels' });
});

export default { ChannelRouter };
