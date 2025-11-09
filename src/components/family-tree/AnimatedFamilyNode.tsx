import { Crown, Heart, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'motion/react';

interface Child {
  id: string;
  name: string;
  image: string;
  isMember: boolean;
}

interface AnimatedFamilyNodeProps {
  id: string;
  name: string;
  image: string;
  relation?: string;
  isOwner?: boolean;
  children?: Child[];
  x: number;
  y: number;
  onHover?: (id: string | null) => void;
  isHighlighted?: boolean;
}

export function AnimatedFamilyNode({ 
  id,
  name, 
  image, 
  relation,
  isOwner = false,
  children = [],
  x,
  y,
  onHover,
  isHighlighted = false
}: AnimatedFamilyNodeProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [showChildren, setShowChildren] = useState(false);

  const handleMouseEnter = () => {
    setIsHovered(true);
    onHover?.(id);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    onHover?.(null);
  };

  const handleClick = () => {
    if (children.length > 0) {
      setShowChildren(!showChildren);
    }
  };

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Glow effect when highlighted */}
      {(isHighlighted || isHovered) && (
        <motion.circle
          cx="0"
          cy="0"
          r={isOwner ? 55 : 50}
          fill="url(#glowGradient)"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.6, scale: 1 }}
          transition={{ duration: 0.3 }}
        />
      )}

      {/* Main circle */}
      <motion.g
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        style={{ cursor: children.length > 0 ? 'pointer' : 'default' }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ 
          type: "spring",
          stiffness: 260,
          damping: 20,
          delay: Math.random() * 0.3 
        }}
      >
        {/* Border circle */}
        <circle
          cx="0"
          cy="0"
          r={isOwner ? 48 : 42}
          fill="white"
          stroke={isOwner ? '#fbbf24' : '#fed7aa'}
          strokeWidth={isOwner ? 4 : 3}
          filter="url(#shadowFilter)"
        />

        {/* Image clip path */}
        <defs>
          <clipPath id={`clip-${id}`}>
            <circle cx="0" cy="0" r={isOwner ? 44 : 38} />
          </clipPath>
        </defs>

        {/* Profile image */}
        <image
          href={image}
          x={isOwner ? -44 : -38}
          y={isOwner ? -44 : -38}
          width={isOwner ? 88 : 76}
          height={isOwner ? 88 : 76}
          clipPath={`url(#clip-${id})`}
          preserveAspectRatio="xMidYMid slice"
        />

        {/* Owner crown */}
        {isOwner && (
          <g transform="translate(30, -35)">
            <motion.circle
              cx="0"
              cy="0"
              r="14"
              fill="url(#crownGradient)"
              filter="url(#shadowFilter)"
              animate={{ 
                rotate: [0, 10, -10, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                repeatType: "reverse"
              }}
            />
            <Crown 
              x="-8" 
              y="-8" 
              width="16" 
              height="16" 
              fill="white"
              stroke="none"
            />
          </g>
        )}

        {/* Children indicator */}
        {children.length > 0 && (
          <g transform="translate(0, 52)">
            <motion.circle
              cx="0"
              cy="0"
              r="12"
              fill="#fed7aa"
              stroke="#fbbf24"
              strokeWidth="2"
              animate={{ scale: showChildren ? 1.2 : 1 }}
            />
            <text
              x="0"
              y="0"
              textAnchor="middle"
              dominantBaseline="central"
              fill="#92400e"
              fontSize="12"
              fontWeight="bold"
            >
              {children.length}
            </text>
          </g>
        )}

        {/* Sparkle effect on hover */}
        {isHovered && (
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            <Sparkles 
              x="-40" 
              y="-40" 
              width="16" 
              height="16" 
              fill="#fbbf24"
              stroke="none"
            />
            <Sparkles 
              x="30" 
              y="-30" 
              width="12" 
              height="12" 
              fill="#f59e0b"
              stroke="none"
            />
          </motion.g>
        )}
      </motion.g>

      {/* Name label */}
      <motion.text
        x="0"
        y={isOwner ? 70 : 65}
        textAnchor="middle"
        fill="#78350f"
        fontSize={isOwner ? 16 : 14}
        fontWeight={isOwner ? "bold" : "600"}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: isOwner ? 70 : 65 }}
        transition={{ delay: 0.2 }}
      >
        {name}
      </motion.text>

      {/* Relation label */}
      {relation && !isOwner && (
        <motion.text
          x="0"
          y="82"
          textAnchor="middle"
          fill="#d97706"
          fontSize="11"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {relation}
        </motion.text>
      )}

      {/* "You" label for owner */}
      {isOwner && (
        <motion.g
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, type: "spring" }}
        >
          <rect
            x="-20"
            y="85"
            width="40"
            height="20"
            rx="10"
            fill="url(#youGradient)"
          />
          <text
            x="0"
            y="97"
            textAnchor="middle"
            fill="white"
            fontSize="12"
            fontWeight="bold"
          >
            YOU
          </text>
        </motion.g>
      )}

      {/* Expanded children */}
      {showChildren && children.length > 0 && (
        <motion.g
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
        >
          <rect
            x="-80"
            y="110"
            width="160"
            height={children.length * 30 + 20}
            rx="10"
            fill="white"
            stroke="#fed7aa"
            strokeWidth="2"
            filter="url(#shadowFilter)"
          />
          {children.map((child, index) => (
            <g key={child.id} transform={`translate(0, ${130 + index * 30})`}>
              <circle
                cx="-50"
                cy="0"
                r="12"
                fill="white"
                stroke="#fbbf24"
                strokeWidth="2"
              />
              <image
                href={child.image}
                x="-62"
                y="-12"
                width="24"
                height="24"
                clipPath={`url(#clip-child-${child.id})`}
                preserveAspectRatio="xMidYMid slice"
              />
              <defs>
                <clipPath id={`clip-child-${child.id}`}>
                  <circle cx="-50" cy="0" r="12" />
                </clipPath>
              </defs>
              <text
                x="-30"
                y="3"
                fill="#78350f"
                fontSize="11"
                fontWeight="500"
              >
                {child.name}
              </text>
              {child.isMember && (
                <circle cx="60" cy="0" r="4" fill="#10b981" />
              )}
            </g>
          ))}
        </motion.g>
      )}
    </g>
  );
}

