import fileIcon from '../../assets/icons/file.png'
import Button from '../common/Button'
import { formatFileSize } from '../../utils/validateFile'

// Shows the file the student picked (before submitting) with a way to remove it.
export default function SelectedFile({ file, onRemove }) {
    return (
        <div className="selected-file">
            <span className="file-icon-box" aria-hidden="true">
                <img src={fileIcon} alt="" />
            </span>
            <div className="selected-file-info">
                <strong className="selected-file-name">{file.name}</strong>
                <span className="selected-file-size">{formatFileSize(file.size)}</span>
            </div>
            <Button
                variant="danger-link"
                onClick={onRemove}
                aria-label={`Remove ${file.name}`}
            >
                Remove
            </Button>
        </div>
    )
}