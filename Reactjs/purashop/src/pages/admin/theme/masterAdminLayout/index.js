import { memo } from 'react';
import Footer from '../../../common/footer';

const MasterAdminLayout = ({ children, ...props }) => {
    return (
        <div {...props}>
            {children}


        </div>
    );
}

export default memo(MasterAdminLayout);
