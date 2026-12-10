import { useCallback, useRef, useState } from 'react';

import {
    Box,
    Button,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    Typography,
} from '@mui/material';

import { CloudUpload } from 'iconoir-react';
import { useLeaf } from 'react-semantic-tree';

import AlertBox from 'src/components/shared/AlertBox';
import { SemanticDialog as Dialog } from 'src/components/shared/Semantic/Dialog';
import { logRocketEvent } from 'src/services/shared';
import { OutlinedChip } from 'src/styledComponents/chips/OutlinedChip';

const MAX_FILE_SIZE_BYTES = 5_000_000;

interface FileUploadDialogProps {
    onClose: () => void;
    onFileRead: (content: string | null) => void;
    open: boolean;
    title: string;
}

export const FileUploadDialog = ({
    onClose,
    onFileRead,
    open,
    title,
}: FileUploadDialogProps) => {
    const { ref: chooseSchemaFileRef } = useLeaf('Choose Schema File');

    const { ref: cancelSchemaUploadRef } = useLeaf('Cancel Schema Upload');

    const { ref: applySchemaUploadRef } = useLeaf('Apply Schema Upload');

    const fileReaderRef = useRef<FileReader | null>(null);

    const [fileError, setFileError] = useState<string | null>(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [isReading, setIsReading] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    const handleClose = useCallback(() => {
        logRocketEvent('FileUpload', {
            status: 'closing',
            isReading,
        });

        if (isReading) {
            return;
        }

        if (fileReaderRef.current) {
            fileReaderRef.current.abort();
        }

        setSelectedFile(null);
        setFileError(null);
        setIsDragOver(false);

        onClose();
    }, [onClose, isReading]);

    const validateAndSetFile = useCallback((file: File) => {
        let fileError: string | null = null;
        let fileContent: File | null = file;

        if (file.size === 0) {
            fileContent = null;
            fileError = 'File appears to be empty.';
        } else if (file.size > MAX_FILE_SIZE_BYTES) {
            fileContent = null;
            fileError = 'File exceeds the 5 MB size limit.';
        }

        setFileError(fileError);
        setSelectedFile(fileContent);
    }, []);

    const handleFileSelect = useCallback(
        (event: React.ChangeEvent<HTMLInputElement>) => {
            const files = event.target.files;

            if (files && files.length > 0) {
                validateAndSetFile(files[0]);
            }

            // Reset input so the same file can be re-selected after clearing
            event.target.value = '';
        },
        [validateAndSetFile]
    );

    const handleConfirm = useCallback(() => {
        if (!selectedFile) {
            return;
        }

        setIsReading(true);

        if (fileReaderRef.current) {
            fileReaderRef.current.abort();
        } else {
            fileReaderRef.current = new FileReader();

            // Put all event handling into a single function so we know
            //  it is complete (abort, fail, success) and then can handle
            //  any outcome instead of multiple event handlers
            fileReaderRef.current.onloadend = (event) => {
                const state = event.target?.readyState ?? null;
                const result = event.target?.result ?? null;

                if (result !== null && state === FileReader.DONE) {
                    onFileRead(result as string);
                    setFileError(null);
                    setSelectedFile(null);
                    setIsReading(false);

                    logRocketEvent('FileUpload', {
                        status: 'success',
                        state,
                    });

                    handleClose();
                } else {
                    setFileError('File read failed. Please try again.');

                    setIsReading(false);

                    logRocketEvent('FileUpload', {
                        status: 'failed',
                        noResult: Boolean(result === null),
                        state,
                    });
                }
            };
        }

        fileReaderRef.current.readAsText(selectedFile);
    }, [handleClose, onFileRead, selectedFile]);

    return (
        <Dialog
            semantic={{ label: 'Schema Upload' }}
            open={open}
            onClose={handleClose}
            maxWidth="sm"
            fullWidth
            disableEscapeKeyDown
        >
            <DialogTitle>{title}</DialogTitle>

            <DialogContent>
                <Stack spacing={2}>
                    {fileError ? (
                        <AlertBox severity="error" short>
                            {fileError}
                        </AlertBox>
                    ) : null}
                    <Box
                        sx={{
                            'bgcolor': isDragOver
                                ? 'action.hover'
                                : 'background.default',
                            'border': '2px dashed',
                            'borderColor': isDragOver
                                ? 'primary.main'
                                : fileError
                                  ? 'error.main'
                                  : 'divider',
                            'borderRadius': 1,
                            'cursor': 'pointer',
                            'mt': 1,
                            'p': 4,
                            'position': 'relative',
                            'textAlign': 'center',
                            '&:hover': {
                                borderColor: fileError
                                    ? 'error.main'
                                    : 'primary.main',
                                bgcolor: 'action.hover',
                            },
                            '&:has(input:focus-visible)': {
                                outline: '2px solid',
                                outlineColor: 'primary.main',
                                outlineOffset: '2px',
                            },
                        }}
                    >
                        <input
                            ref={chooseSchemaFileRef}
                            type="file"
                            title="Upload file"
                            style={{
                                cursor: 'pointer',
                                height: '100%',
                                inset: 0,
                                opacity: 0,
                                position: 'absolute',
                                width: '100%',
                            }}
                            onChange={handleFileSelect}
                            onDragOver={(e) => {
                                e.preventDefault();
                                setIsDragOver(true);
                            }}
                            onDragLeave={() => setIsDragOver(false)}
                            onDrop={() => setIsDragOver(false)}
                        />

                        <Stack
                            spacing={2}
                            sx={{
                                alignItems: 'center',
                            }}
                        >
                            <CloudUpload
                                style={{
                                    width: 40,
                                    height: 40,
                                    marginBottom: 8,
                                    opacity: isDragOver ? 1 : 0.5,
                                }}
                            />

                            {selectedFile ? (
                                <OutlinedChip
                                    variant="outlined"
                                    label={selectedFile.name}
                                    onDelete={() => {
                                        setFileError(null);
                                        setSelectedFile(null);
                                    }}
                                />
                            ) : (
                                <Stack spacing={1}>
                                    <Typography>
                                        Drag and drop a file here, or click to
                                        browse
                                    </Typography>
                                    <Typography>Max file size: 5 MB</Typography>
                                </Stack>
                            )}
                        </Stack>
                    </Box>
                </Stack>
            </DialogContent>

            <DialogActions>
                <Button
                    ref={cancelSchemaUploadRef}
                    disabled={isReading}
                    onClick={handleClose}
                    variant="outlined"
                    size="small"
                >
                    Cancel
                </Button>
                <Button
                    ref={applySchemaUploadRef}
                    disabled={!selectedFile || isReading}
                    onClick={handleConfirm}
                    variant="contained"
                    size="small"
                >
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    );
};
