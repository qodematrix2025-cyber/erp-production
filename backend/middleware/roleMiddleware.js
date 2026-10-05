const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    const hasRequestedRole = roles.includes(req.user.role);
    const isSupervisor =
      roles.includes("supervisor") && req.user.isSupervisor === true;

    if (!hasRequestedRole && !isSupervisor) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    next();
  };
};

export default authorizeRoles;
