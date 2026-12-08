
import React from "react";

type CardProps = React.HTMLAttributes<HTMLDivElement>

export const Card: React.FC<CardProps> = ({ children, className = "", ...props }) => {
  return (
    <div
      className={`bg-green-50 rounded-2xl shadow-sm border border-gray-100 text-black ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

type CardContentProps = React.HTMLAttributes<HTMLDivElement>

export const CardContent: React.FC<CardContentProps> = ({
  children,
  className = "",
  ...props
}) => {
  return (
    <div className={`p-6 ${className}`} {...props}>
      {children}
    </div>
  );
};

