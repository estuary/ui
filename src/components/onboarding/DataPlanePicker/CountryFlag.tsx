import { Box } from '@mui/material';

const WIDTH = 18;
const HEIGHT = 12;

interface CountryFlagProps {
    // SVG markup from `cloudRegions`.
    flag: string | undefined;
}

export const CountryFlag = ({ flag }: CountryFlagProps) =>
    flag ? (
        <Box
            component="img"
            src={`data:image/svg+xml,${encodeURIComponent(flag)}`}
            alt=""
            width={WIDTH}
            height={HEIGHT}
            sx={{
                flexShrink: 0,
                display: 'block',
                borderRadius: '2px',
                objectFit: 'cover',
                // Keeps white flags visible on a white menu.
                outline: (theme) => `1px solid ${theme.palette.divider}`,
                outlineOffset: '-1px',
            }}
        />
    ) : (
        // Holds the slot so names line up across options.
        <Box sx={{ flexShrink: 0, width: WIDTH, height: HEIGHT }} />
    );
