import { parse } from "cookie";

const cookieParser = (req, _res, next) => {
  const cookieHeader = req.headers.cookie;
  req.cookies = cookieHeader ? parse(cookieHeader) : {};
  next();
};

export default cookieParser;
